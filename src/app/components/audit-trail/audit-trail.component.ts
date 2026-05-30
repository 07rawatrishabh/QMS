import { Component, Input, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../service/api.service';

/**
 * Audit Trail Component
 * Displays change history for any QMS entity
 * Shows who changed what, when, and what values changed
 */

interface AuditLog {
  id: number;
  entity_type: string;
  entity_id: number;
  action: string; // created, updated, status_changed, etc.
  field_changed?: string;
  old_value?: string;
  new_value?: string;
  actor: string; // user name
  timestamp: string; // ISO date
}

@Component({
  selector: 'app-audit-trail-widget',
  templateUrl: './audit-trail.component.html',
  styleUrl: './audit-trail.component.css',
})
export class AuditTrailWidgetComponent implements OnInit {
  @Input() entityType = '';
  @Input() entityId: number | null = null;
  @Input() autoLoad = true;

  logs: AuditLog[] = [];
  expanded = false;

  constructor(private api: ApiService) {}

  ngOnInit() {
    if (this.autoLoad && this.entityId) {
      this.loadAuditLog();
    }
  }

  toggleExpanded() {
    this.expanded = !this.expanded;
    if (this.expanded && this.logs.length === 0 && this.entityId) {
      this.loadAuditLog();
    }
  }

  loadAuditLog() {
    if (!this.entityId || !this.entityType) return;

    // Note: This assumes audit-trail endpoint exists
    // If not, you can integrate with your audit logging service
    this.api.get<AuditLog[]>(`audit-trail`, {
      entity_type: this.entityType,
      entity_id: this.entityId,
    }).subscribe({
      next: (logs) => {
        // Sort by timestamp descending (newest first)
        this.logs = logs.sort((a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
      },
      error: () => {
        // Silently fail if audit log endpoint not available
        this.logs = [];
      },
    });
  }

  getActionLabel(action: string): string {
    const labels: Record<string, string> = {
      created: 'Created',
      updated: 'Updated',
      status_changed: 'Status Changed',
      phase_transition: 'Phase Transition',
      approved: 'Approved',
      rejected: 'Rejected',
      linked: 'Record Linked',
      unlinked: 'Record Unlinked',
      comment_added: 'Comment Added',
    };
    return labels[action] || action;
  }
}
