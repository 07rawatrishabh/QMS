import { Component, HostBinding, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { ToolboxItem } from '../../models/node-type.enum';
import { ProcessBuilderService } from '../../services/process-builder.service';

@Component({
  selector: 'app-pb-toolbox',
  templateUrl: './toolbox.component.html',
  styleUrls: ['./toolbox.component.scss'],
})
export class ToolboxComponent implements OnInit, OnDestroy {
  readonly processItems: ToolboxItem[] = [
    { type: 'process', label: 'BMR Overview',           icon: 'description',       category: 'process', description: 'Batch record header and overview' },
    { type: 'process', label: 'Material Verification',  icon: 'assignment_turned_in', category: 'process', description: 'Verify raw materials before dispensing' },
    { type: 'process', label: 'Equipment Readiness',    icon: 'build',             category: 'process', description: 'Confirm equipment is qualified and ready' },
    { type: 'process', label: 'Line Clearance Checklist',icon: 'playlist_add_check', category: 'process', description: 'Line clearance checklist before production' },
    { type: 'process', label: 'Environmental Conditions',icon: 'wb_sunny',         category: 'process', description: 'Record temperature, humidity and pressure' },
    { type: 'process', label: 'Weigh & Dispense',       icon: 'linear_scale',      category: 'process', description: 'Record material weighing and dispensing' },
    { type: 'process', label: 'Manufacturing Steps',    icon: 'settings',          category: 'process', description: 'Step-by-step manufacturing instructions' },
    { type: 'process', label: 'IPC Data Sheet',         icon: 'assessment',        category: 'process', description: 'In-process control parameter checks' },
    { type: 'process', label: 'Yield Reconciliation',   icon: 'account_balance',   category: 'process', description: 'Yield calculation and reconciliation' },
    { type: 'process', label: 'QA Review & Release',    icon: 'verified_user',     category: 'process', description: 'Quality assurance review and batch release' },
  ];

  isCollapsed = false;
  private existingProcessLabels = new Set<string>();
  private subs = new Subscription();

  @HostBinding('class.host-collapsed') get hostCollapsed() { return this.isCollapsed; }

  constructor(private svc: ProcessBuilderService) {}

  ngOnInit(): void {
    this.subs.add(
      this.svc.flow.subscribe(flow => {
        this.existingProcessLabels = new Set(
          flow.nodes
            .filter(node => node.type === 'process')
            .map(node => this.normalizeLabel(node.label))
        );
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  trackByLabel(_: number, item: ToolboxItem): string { return item.label; }

  isItemDisabled(item: ToolboxItem): boolean {
    return item.type === 'process' && this.existingProcessLabels.has(this.normalizeLabel(item.label));
  }

  onDragStart(event: DragEvent, item: ToolboxItem): void {
    if (this.isItemDisabled(item)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (!event.dataTransfer) return;
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('application/x-pb-toolbox-item', JSON.stringify(item));
    event.dataTransfer.setData('text/plain', item.type);
    this.svc.setPendingDrop(item);
  }

  onDragEnd(_event: DragEvent): void {
    this.svc.setPendingDrop(null);
  }

  onDragStartItem(event: DragEvent, item: ToolboxItem): void {
    if (this.isItemDisabled(item)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.onDragStart(event, item);
    const el = event.currentTarget as HTMLElement;
    el.classList.add('dragging');
  }

  onDragEndItem(event: DragEvent): void {
    this.onDragEnd(event);
    const el = event.currentTarget as HTMLElement;
    el.classList.remove('dragging');
  }

  private normalizeLabel(label: string): string {
    return label.trim().toLowerCase();
  }
}
