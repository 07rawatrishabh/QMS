import {
  Component, HostListener, Input, OnDestroy, OnInit
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ProcessBuilderService } from '../../services/process-builder.service';
import { Connection, DraftConnection, ProcessFlow, PortSide } from '../../models/process-flow.model';

@Component({
  selector: 'app-pb-connection-layer',
  templateUrl: './connection-layer.component.html',
  styleUrls: ['./connection-layer.component.scss'],
})
export class ConnectionLayerComponent implements OnInit, OnDestroy {
  @Input() flow!: ProcessFlow;
  @Input() zoom = 1;
  @Input() panX = 0;
  @Input() panY = 0;

  draft: DraftConnection | null = null;
  selectedConnectionId: string | null = null;

  private subs = new Subscription();

  constructor(private svc: ProcessBuilderService) {}

  ngOnInit(): void {
    this.subs.add(this.svc.draftConnection.subscribe(d => this.draft = d));
    this.subs.add(this.svc.selectedConnectionId.subscribe(id => this.selectedConnectionId = id));
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    if (!this.draft) return;
    const canvas = document.querySelector('.canvas-outer') as HTMLElement;
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return;
    const scrollLeft = canvas?.scrollLeft ?? 0;
    const scrollTop  = canvas?.scrollTop  ?? 0;
    this.draft = {
      ...this.draft,
      currentX: (e.clientX - rect.left + scrollLeft) / this.zoom,
      currentY: (e.clientY - rect.top  + scrollTop)  / this.zoom,
    };
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    if (!this.draft) return;
    this.svc.setDraftConnection(null);
  }

  onPortMouseUp(e: MouseEvent, nodeId: string, port: PortSide): void {
    if (!this.draft || this.draft.fromNodeId === nodeId) {
      this.svc.setDraftConnection(null);
      return;
    }
    this.svc.addConnection({
      fromNodeId: this.draft.fromNodeId,
      fromPort:   this.draft.fromPort,
      toNodeId:   nodeId,
      toPort:     port,
    });
    this.svc.setDraftConnection(null);
    e.stopPropagation();
  }

  selectConnection(id: string): void {
    this.svc.selectConnection(id);
  }

  deleteConnection(e: MouseEvent, id: string): void {
    e.preventDefault();
    e.stopPropagation();
    this.svc.deleteConnection(id);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if ((e.code === 'Delete' || e.code === 'Backspace') && this.selectedConnectionId) {
      this.svc.deleteConnection(this.selectedConnectionId);
    }
  }

  portCenter(nodeId: string, port: PortSide): { x: number; y: number } {
    const node = this.flow.nodes.find(n => n.id === nodeId);
    if (!node) return { x: 0, y: 0 };
    const w = node.size.width;
    const h = node.size.height ?? 100;
    switch (port) {
      case 'top':    return { x: node.position.x + w / 2, y: node.position.y };
      case 'bottom': return { x: node.position.x + w / 2, y: node.position.y + h };
      case 'left':   return { x: node.position.x,         y: node.position.y + h / 2 };
      case 'right':  return { x: node.position.x + w,     y: node.position.y + h / 2 };
    }
  }

  bezierPath(c: Connection): string {
    const from = this.portCenter(c.fromNodeId, c.fromPort);
    const to   = this.portCenter(c.toNodeId,   c.toPort);
    return this.makeBezier(from.x, from.y, to.x, to.y, c.fromPort, c.toPort);
  }

  draftPath(): string {
    if (!this.draft) return '';
    return this.makeBezier(
      this.draft.startX, this.draft.startY,
      this.draft.currentX, this.draft.currentY,
      this.draft.fromPort, 'top'
    );
  }

  private makeBezier(x1: number, y1: number, x2: number, y2: number,
                     fromPort: PortSide, toPort: PortSide): string {
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const offset = Math.max(60, (dx + dy) * 0.3);

    let cx1 = x1, cy1 = y1, cx2 = x2, cy2 = y2;
    switch (fromPort) {
      case 'right':  cx1 = x1 + offset; break;
      case 'left':   cx1 = x1 - offset; break;
      case 'bottom': cy1 = y1 + offset; break;
      case 'top':    cy1 = y1 - offset; break;
    }
    switch (toPort) {
      case 'right':  cx2 = x2 + offset; break;
      case 'left':   cx2 = x2 - offset; break;
      case 'bottom': cy2 = y2 + offset; break;
      case 'top':    cy2 = y2 - offset; break;
    }

    return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`;
  }

  labelPos(c: Connection): { x: number; y: number } {
    const from = this.portCenter(c.fromNodeId, c.fromPort);
    const to   = this.portCenter(c.toNodeId,   c.toPort);
    return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  }

  trackById(_: number, c: Connection): string { return c.id; }
}
