import { Component, OnInit } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { AuthService } from '../../../service/auth.service';
import { BPRService } from '../../../service/bpr.service';
import { BPRListItem } from '../../../models/bpr.model';

@Component({
  selector: 'app-bpr-template-list',
  templateUrl: './bpr-template-list.component.html',
  styleUrl: './bpr-template-list.component.scss'
})
export class BprTemplateListComponent implements OnInit {
  items: BPRListItem[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter: 'Draft' | 'In Progress' | 'Completed' | '' = '';

  constructor(
    private bprService: BPRService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private router: Router
  ) { }

  ngOnInit() {
    this.load();
  }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;

    this.bprService.list(params).subscribe((r) => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() {
    this.page = 1;
    this.load();
  }

  onPage(e: { pageIndex: number; pageSize: number }) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  view(id: number) {
    this.router.navigate(['/qms/bpr-templates', id], { queryParams: { mode: 'view' } });
  }

  start(id: number) {
    if (!confirm('Start this BPR? Status will change to In Progress.')) return;
    this.bprService.start(id).subscribe({
      next: () => {
        this.snack.open('BPR started', '', { duration: 2000 });
        this.load();
      },
      error: (e) => {
        this.snack.open(e.error?.error || 'Error starting BPR', '', { duration: 3000 });
      }
    });
  }

  complete(id: number) {
    const totalPacked = prompt('Enter total packed quantity:');
    if (!totalPacked || isNaN(Number(totalPacked))) return;

    const rejected = prompt('Enter rejected quantity:');
    if (rejected === null || isNaN(Number(rejected))) return;

    this.bprService.complete(id, {
      total_packed_qty: Number(totalPacked),
      rejected_qty: Number(rejected)
    }).subscribe({
      next: () => {
        this.snack.open('BPR completed', '', { duration: 2000 });
        this.load();
      },
      error: (e) => {
        this.snack.open(e.error?.error || 'Error completing BPR', '', { duration: 3000 });
      }
    });
  }

  eSign(id: number) {
    if (!confirm('E-Sign this BPR for QA approval?')) return;
    this.bprService.esign(id).subscribe({
      next: () => {
        this.snack.open('BPR e-signed successfully', '', { duration: 2000 });
        this.load();
      },
      error: (e) => {
        this.snack.open(e.error?.error || 'Error e-signing BPR', '', { duration: 3000 });
      }
    });
  }

  del(id: number) {
    if (!confirm('Delete this BPR? Only Draft BPRs can be deleted.')) return;
    this.bprService.delete(id).subscribe({
      next: () => {
        this.snack.open('Deleted', '', { duration: 2000 });
        this.load();
      },
      error: (e) => {
        this.snack.open(e.error?.error || 'Error deleting BPR', '', { duration: 3000 });
      }
    });
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
}
