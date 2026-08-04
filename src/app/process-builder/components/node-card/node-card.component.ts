import {
  Component, ElementRef, Input, OnInit, OnDestroy, ViewChild
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ProcessBuilderService } from '../../services/process-builder.service';
import { ProcessNode, PortSide } from '../../models/process-flow.model';
import { NODE_TYPE_ICONS, NODE_TYPE_LABELS } from '../../models/node-type.enum';

@Component({
  selector: 'app-pb-node-card',
  templateUrl: './node-card.component.html',
  styleUrls: ['./node-card.component.scss'],
  host: {
    '[style.left.px]':   'node.position.x',
    '[style.top.px]':    'node.position.y',
    '[style.width.px]':  'node.size.width',
    '[class.selected]':  'selected',
    '[class.node-card]': 'true',
  }
})
export class NodeCardComponent implements OnInit, OnDestroy {
  @Input() node!: ProcessNode;
  @Input() selected = false;

  @ViewChild('labelInput') labelInputRef?: ElementRef<HTMLInputElement>;

  editingLabel = false;
  editLabel    = '';

  readonly PORTS: PortSide[] = ['top', 'bottom', 'left', 'right'];
  private subs = new Subscription();

  constructor(
    private svc: ProcessBuilderService,
    private hostRef: ElementRef<HTMLElement>,
  ) {}

  ngOnInit(): void {}
  ngOnDestroy(): void { this.subs.unsubscribe(); }

  get icon(): string  { return NODE_TYPE_ICONS[this.node.type]; }
  get badge(): string { return NODE_TYPE_LABELS[this.node.type]; }
  get displayNodeId(): string {
    if (this.node.type === 'process') {
      return `OP-${this.node.config?.['sequenceNo'] || '?'}`;
    }
    return this.node.id;
  }

  get isBmrOverview(): boolean {
    return this.svc.isBmrOverviewNode(this.node);
  }

  // ─── Click ───────────────────────────────────────────────────────────────
  onCardClick(e: MouseEvent): void {
    e.stopPropagation();
    this.svc.closeContextMenu();
    if (this.node.label.trim().toLowerCase() === 'bmr overview') {
      this.svc.selectNode(null);
      this.openNodeActionMenu(e);
      return;
    }
    this.svc.selectNode(this.node.id);
  }

  onCardMouseUp(e: MouseEvent): void {
    const draft = this.svc.getDraftConnection();
    if (!draft) return;
    e.stopPropagation();
    if (draft.fromNodeId === this.node.id) {
      this.svc.setDraftConnection(null);
      return;
    }
    this.svc.addConnection({
      fromNodeId: draft.fromNodeId,
      fromPort: draft.fromPort,
      toNodeId: this.node.id,
      toPort: this.nearestPort(e.clientX, e.clientY),
    });
    this.svc.setDraftConnection(null);
  }

  // ─── Right-click context menu ─────────────────────────────────────────────
  onContextMenu(e: MouseEvent): void {
    e.preventDefault();
    e.stopPropagation();
    this.svc.selectNode(this.node.id);
    this.openNodeActionMenu(e);
  }

  private openNodeActionMenu(e: MouseEvent): void {
    const margin = 10;
    const menuWidth = 220;
    const menuHeight = 240;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let x = e.clientX + margin;
    if (x + menuWidth > vw - margin) x = e.clientX - menuWidth - margin;
    x = Math.max(margin, Math.min(x, vw - menuWidth - margin));
    let y = e.clientY + margin;
    if (y + menuHeight > vh - margin) y = e.clientY - menuHeight - margin;
    y = Math.max(margin, Math.min(y, vh - menuHeight - margin));
    this.svc.openContextMenu({ nodeId: this.node.id, x, y });
  }

  // ─── Label edit ──────────────────────────────────────────────────────────
  startEditLabel(e: MouseEvent): void {
    e.stopPropagation();
    this.editingLabel = true;
    this.editLabel = this.node.label;
    setTimeout(() => this.labelInputRef?.nativeElement.focus());
  }

  saveLabel(): void {
    if (this.editLabel.trim()) this.svc.updateNodeLabel(this.node.id, this.editLabel.trim());
    this.editingLabel = false;
  }

  // ─── Delete ──────────────────────────────────────────────────────────────
  onDelete(e: MouseEvent): void {
    e.stopPropagation();
    if (this.isBmrOverview) return;
    this.svc.deleteNode(this.node.id);
  }

  // ─── Port connections ─────────────────────────────────────────────────────
  onPortMouseDown(e: MouseEvent, port: PortSide): void {
    e.stopPropagation();
    this.svc.setDraftConnection({
      fromNodeId: this.node.id,
      fromPort:   port,
      startX:     this.node.position.x + this.portOffset(port).x,
      startY:     this.node.position.y + this.portOffset(port).y,
      currentX:   this.node.position.x + this.portOffset(port).x,
      currentY:   this.node.position.y + this.portOffset(port).y,
    });
  }

  onPortMouseUp(e: MouseEvent, port: PortSide): void {
    e.stopPropagation();
    const draft = this.svc.getDraftConnection();
    if (!draft) return;
    if (draft.fromNodeId === this.node.id) {
      this.svc.setDraftConnection(null);
      return;
    }
    this.svc.addConnection({
      fromNodeId: draft.fromNodeId,
      fromPort: draft.fromPort,
      toNodeId: this.node.id,
      toPort: port,
    });
    this.svc.setDraftConnection(null);
  }

  private portOffset(port: PortSide): { x: number; y: number } {
    const w = this.node.size.width;
    const h = this.node.size.height ?? 100;
    switch (port) {
      case 'top':    return { x: w / 2, y: 0 };
      case 'bottom': return { x: w / 2, y: h };
      case 'left':   return { x: 0,     y: h / 2 };
      case 'right':  return { x: w,     y: h / 2 };
    }
  }

  private nearestPort(clientX: number, clientY: number): PortSide {
    const rect = this.hostRef.nativeElement.getBoundingClientRect();
    const distances: Array<{ port: PortSide; distance: number }> = [
      { port: 'top',    distance: Math.abs(clientY - rect.top) },
      { port: 'bottom', distance: Math.abs(clientY - rect.bottom) },
      { port: 'left',   distance: Math.abs(clientX - rect.left) },
      { port: 'right',  distance: Math.abs(clientX - rect.right) },
    ];
    return distances.reduce((a, b) => b.distance < a.distance ? b : a).port;
  }
}
