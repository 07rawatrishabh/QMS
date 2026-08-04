import {
  Component, ElementRef, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewChild
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ProcessBuilderService } from '../../services/process-builder.service';
import { ProcessFlow, ProcessNode } from '../../models/process-flow.model';
import { ToolboxItem } from '../../models/node-type.enum';

@Component({
  selector: 'app-pb-canvas',
  templateUrl: './canvas.component.html',
  styleUrls: ['./canvas.component.scss'],
})
export class CanvasComponent implements OnInit, OnDestroy {
  // The outer scrollable container
  @ViewChild('canvasEl', { static: true }) canvasEl!: ElementRef<HTMLDivElement>;

  flow!: ProcessFlow;
  selectedNodeId: string | null = null;
  canUndo = false;
  canRedo = false;

  @Input() saving = false;
  @Output() saveTriggered = new EventEmitter<void>();

  zoom = 1;

  // Space+drag / middle-mouse pan (translates scroll position, not transform)
  private _isPanning = false;
  get isPanningPublic(): boolean { return this._isPanning; }
  private panStart = { x: 0, y: 0, scrollLeft: 0, scrollTop: 0 };

  private draggingNodeId: string | null = null;
  private dragOffset = { x: 0, y: 0 };
  private spaceHeld = false;

  private subs = new Subscription();

  constructor(private svc: ProcessBuilderService) {}

  ngOnInit(): void {
    this.subs.add(this.svc.flow.subscribe(f => this.flow = f));
    this.subs.add(this.svc.selectedNodeId.subscribe(id => this.selectedNodeId = id));
    this.subs.add(this.svc.canUndo.subscribe(v => this.canUndo = v));
    this.subs.add(this.svc.canRedo.subscribe(v => this.canRedo = v));
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }

  // ─── Coordinate conversion ────────────────────────────────────────────
  // Converts viewport clientX/Y → canvas logical coordinates (accounting for scroll + zoom)
  private canvasPoint(clientX: number, clientY: number): { x: number; y: number } {
    const el = this.canvasEl.nativeElement;
    const rect = el.getBoundingClientRect();
    return {
      x: (clientX - rect.left + el.scrollLeft) / this.zoom,
      y: (clientY - rect.top  + el.scrollTop)  / this.zoom,
    };
  }

  private isEditableTarget(target: EventTarget | null): boolean {
    return target instanceof HTMLElement &&
      !!target.closest('input, textarea, button, select, [contenteditable="true"], .mat-mdc-form-field, .ctx-menu');
  }

  // ─── HTML5 drag-and-drop from toolbox ────────────────────────────────
  private isPointerInsideCanvas(e: DragEvent): boolean {
    const rect = this.canvasEl.nativeElement.getBoundingClientRect();
    return e.clientX >= rect.left && e.clientX <= rect.right &&
           e.clientY >= rect.top  && e.clientY <= rect.bottom;
  }

  onDragOver(event: DragEvent): void {
    if (!this.svc.getPendingDrop()) return;
    if (!this.isPointerInsideCanvas(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  }

  onNativeDrop(event: DragEvent): void {
    const item = this.resolveDropItem(event);
    if (!item) return;
    if (!this.isPointerInsideCanvas(event)) return;
    event.preventDefault();
    event.stopPropagation();

    const point = this.canvasPoint(event.clientX, event.clientY);
    const snappedX = Math.round(point.x / 20) * 20;
    const snappedY = Math.round(point.y / 20) * 20;

    this.svc.addNode(item.type, snappedX, snappedY, item.label, {
      defaultPhase: item.type === 'process',
    });
    this.svc.setPendingDrop(null);
  }

  private resolveDropItem(event: DragEvent): ToolboxItem | null {
    const raw = event.dataTransfer?.getData('application/x-pb-toolbox-item');
    if (raw) {
      try { return JSON.parse(raw) as ToolboxItem; } catch { /* fall through */ }
    }
    return this.svc.getPendingDrop();
  }

  @HostListener('document:dragover', ['$event'])
  onDocumentDragOver(event: DragEvent): void { this.onDragOver(event); }

  @HostListener('document:drop', ['$event'])
  onDocumentDrop(event: DragEvent): void { this.onNativeDrop(event); }

  // ─── Keyboard ────────────────────────────────────────────────────────
  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (this.isEditableTarget(e.target)) return;
    if (e.code === 'Space') { this.spaceHeld = true; e.preventDefault(); }
    if (e.code === 'Delete' || e.code === 'Backspace') {
      if (this.selectedNodeId) this.svc.deleteNode(this.selectedNodeId);
    }
  }

  @HostListener('document:keyup', ['$event'])
  onKeyUp(e: KeyboardEvent): void {
    if (e.code === 'Space') this.spaceHeld = false;
  }

  // ─── Mouse: canvas click (deselect), pan, node drag ──────────────────
  onMouseDown(e: MouseEvent): void {
    if (this.isEditableTarget(e.target)) return;

    const isMiddle = e.button === 1;
    if (isMiddle || (this.spaceHeld && e.button === 0)) {
      this._isPanning = true;
      const el = this.canvasEl.nativeElement;
      this.panStart = { x: e.clientX, y: e.clientY, scrollLeft: el.scrollLeft, scrollTop: el.scrollTop };
      e.preventDefault();
      return;
    }

    // Click on empty canvas → deselect
    if ((e.target as HTMLElement).classList.contains('canvas-outer') ||
        (e.target as HTMLElement).classList.contains('canvas-content') ||
        (e.target as HTMLElement).classList.contains('canvas-scroll-area')) {
      this.svc.selectNode(null);
    }
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    if (this._isPanning) {
      const el = this.canvasEl.nativeElement;
      el.scrollLeft = this.panStart.scrollLeft - (e.clientX - this.panStart.x);
      el.scrollTop  = this.panStart.scrollTop  - (e.clientY - this.panStart.y);
    }

    if (this.draggingNodeId) {
      const node = this.flow.nodes.find(n => n.id === this.draggingNodeId)!;
      const point = this.canvasPoint(e.clientX, e.clientY);
      const newX = Math.round((point.x - this.dragOffset.x) / 20) * 20;
      const newY = Math.round((point.y - this.dragOffset.y) / 20) * 20;
      if (node.position.x !== newX || node.position.y !== newY) {
        this.svc.updateNodePosition(this.draggingNodeId, newX, newY);
      }
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this._isPanning = false;
    if (this.draggingNodeId) this.svc.endNodePositionDrag();
    this.draggingNodeId = null;
  }

  // ─── Wheel: Ctrl+scroll = zoom (centered on pointer), plain scroll = native ─
  onWheel(e: WheelEvent): void {
    if (!e.ctrlKey) return;  // let browser handle native scroll
    e.preventDefault();

    const el = this.canvasEl.nativeElement;
    const rect = el.getBoundingClientRect();

    // Pointer position in logical canvas coords before zoom
    const pointerCanvasX = (e.clientX - rect.left + el.scrollLeft) / this.zoom;
    const pointerCanvasY = (e.clientY - rect.top  + el.scrollTop)  / this.zoom;

    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const nextZoom = Math.min(2, Math.max(0.25, +(this.zoom + delta).toFixed(2)));
    if (nextZoom === this.zoom) return;
    this.zoom = nextZoom;

    // Adjust scroll so the canvas point under the pointer stays fixed
    el.scrollLeft = pointerCanvasX * this.zoom - (e.clientX - rect.left);
    el.scrollTop  = pointerCanvasY * this.zoom - (e.clientY - rect.top);
  }

  // ─── Node drag on canvas ─────────────────────────────────────────────
  startNodeDrag(e: MouseEvent, node: ProcessNode): void {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.port, .delete-btn, .node-label-input, .ctx-menu')) return;
    e.stopPropagation();
    this.draggingNodeId = node.id;
    const point = this.canvasPoint(e.clientX, e.clientY);
    this.dragOffset = { x: point.x - node.position.x, y: point.y - node.position.y };
    this.svc.selectNode(node.id);
    this.svc.startNodePositionDrag(node.id);
  }

  // ─── Zoom HUD controls ────────────────────────────────────────────────
  zoomIn():  void { this.zoom = Math.min(2,    +(this.zoom + 0.1).toFixed(2)); }
  zoomOut(): void { this.zoom = Math.max(0.25, +(this.zoom - 0.1).toFixed(2)); }

  undoAction(): void { this.svc.undo(); }
  redoAction(): void { this.svc.redo(); }

  fitToScreen(): void {
    const el = this.canvasEl.nativeElement;
    this.zoom = 1;
    el.scrollLeft = 0;
    el.scrollTop  = 0;
  }

  get zoomPercent(): number { return Math.round(this.zoom * 100); }

  trackById(_: number, node: ProcessNode): string { return node.id; }
}
