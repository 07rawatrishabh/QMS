import { Component, OnInit } from '@angular/core';
import { ApiService, PagedResult } from '../../../service/api.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-assessment-list',
  templateUrl: './assessment-list.component.html',
  styleUrls: ['./assessment-list.component.css']
})
export class AssessmentListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  resultFilter = '';
  loading = false;
  signData: any = null;

  constructor(
    private api: ApiService,
    private snack: MatSnackBar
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
    if (this.resultFilter) params.result = this.resultFilter;

    this.api.get<PagedResult<any>>('assessments', params).subscribe({
      next: (res) => {
        this.items = res.items ?? [];
        this.total = res.total || this.items.length;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.items = [];
        this.snack.open('Unable to load assessments', '', { duration: 3000 });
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

  deleteItem(id: string) {
    if (confirm('Are you sure you want to delete this assessment?')) {
      this.api.delete(`assessments/${id}`).subscribe(() => {
        this.snack.open('Assessment deleted', '', { duration: 2000 });
        this.load();
      });
    }
  }

  openEsignModal(item: any): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.ASSESSMENTS_EVALUATIONS,
      process_id: item.history_id || item.pendingesignId,
    };
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.load();
  }
}
