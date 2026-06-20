import { Component, OnInit } from '@angular/core';
import { ApiService, PagedResult } from '../../../service/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-training-record-list',
  templateUrl: './training-record-list.component.html',
  styleUrls: ['./training-record-list.component.css']
})
export class TrainingRecordListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';
  loading = false;
  signData: any = null;

  constructor(
    private api: ApiService,
    private snack: MatSnackBar,
    public router: Router
  ) {}

  ngOnInit() {
    this.load();
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    const s = status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `status-${s}`;
  }

  load() {
    this.loading = true;
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;

    this.api.get<PagedResult<any>>('training-records', params).subscribe({
      next: (res) => {
        this.items = res.items ?? [];
        this.total = res.total || this.items.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.items = [];
        this.snack.open('Unable to load training records', '', { duration: 3000 });
      }
    });
  }

  onSearch() {
    this.page = 1;
    this.load();
  }

  onPageEvent(p: number) {
    this.page = p;
    this.load();
  }

  deleteRecord(id: string) {
    if (confirm('Are you sure you want to delete this record?')) {
      this.api.delete(`training-records/${id}`).subscribe(() => {
        this.snack.open('Record deleted', '', { duration: 2000 });
        this.load();
      });
    }
  }

  openEsignModal(item: any): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.TRAINING_RECORDS,
      process_id: item.history_id || item.pendingesignId,
    };
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.load();
  }
}
