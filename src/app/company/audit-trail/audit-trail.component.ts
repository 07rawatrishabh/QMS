import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService, PagedResult } from '../../service/api.service';

interface AuditLog {
  id: number;
  user_email: string;
  user_name: string;
  action: string;
  module: string;
  record_id: number;
  record_identifier: string;
  description: string;
  ip_address: string;
  created_at: string;
}

const ACTION_COLORS: Record<string, string> = {
  CREATE:  '#2e7d32',
  UPDATE:  '#1565c0',
  DELETE:  '#c62828',
  APPROVE: '#6a1b9a',
  SUBMIT:  '#e65100',
  LOGIN:   '#00695c',
};

@Component({
  selector: 'app-audit-trail',
  templateUrl: './audit-trail.component.html',
  styleUrl:    './audit-trail.component.scss',
})
export class AuditTrailComponent implements OnInit {
  items: AuditLog[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;

  // filters
  search   = '';
  module   = '';
  action   = '';
  dateFrom = '';
  dateTo   = '';

  modules: string[] = [];
  actions: string[] = [];

  cols = ['created_at', 'user', 'action', 'module', 'record', 'description', 'ip_address'];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get<{ modules: string[]; actions: string[] }>('audit-trail/meta').subscribe({
      next: meta => { this.modules = meta.modules; this.actions = meta.actions; },
    });
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<PagedResult<AuditLog>>('audit-trail', {
      page:      this.page,
      pageSize:  this.pageSize,
      search:    this.search   || undefined,
      module:    this.module   || undefined,
      action:    this.action   || undefined,
      date_from: this.dateFrom || undefined,
      date_to:   this.dateTo   || undefined,
    }).subscribe({
      next: r => { this.items = r.items; this.total = r.total; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  onPage(e: any) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  applyFilters() {
    this.page = 1;
    this.load();
  }

  reset() {
    this.search = '';
    this.module = '';
    this.action = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.page = 1;
    this.load();
  }

  actionColor(action: string): string {
    return ACTION_COLORS[action] ?? '#555';
  }
}
