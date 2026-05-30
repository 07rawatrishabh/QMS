import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/**
 * Related Records Component
 * Displays linked records for any QMS entity
 * Used in detail pages to show related deviations, CAPAs, Changes, etc.
 */

interface RelatedRecord {
  id: number;
  displayId: string; // e.g., "DEV-001", "CAP-0001"
  title: string;
  status: string;
  type: string; // e.g., 'deviation', 'capa', 'change', 'complaint', 'training'
  link?: string; // route link, auto-constructed if not provided
}

@Component({
  selector: 'app-related-records',
  templateUrl: './related-records.component.html',
  styleUrl: './related-records.component.css',
})
export class RelatedRecordsComponent {
  @Input() title = 'Related Records';
  @Input() records: RelatedRecord[] = [];
  @Input() baseRouteMap: Record<string, string> = {
    deviation: '/qms/deviations',
    capa: '/qms/capas',
    change: '/qms/changes',
    complaint: '/qms/complaints',
    oos_oot: '/qms/oos-oot',
    training: '/qms/trainings',
  };

  getLink(record: RelatedRecord): string {
    if (record.link) return record.link;
    const baseRoute = this.baseRouteMap[record.type] || '/';
    return `${baseRoute}/${record.id}`;
  }
}
