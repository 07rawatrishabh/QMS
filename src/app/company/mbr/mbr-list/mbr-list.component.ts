import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MbrService } from '../../../service/mbr.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-mbr-list',
  templateUrl: './mbr-list.component.html',
  styleUrls: ['./mbr-list.component.scss'],
})
export class MbrListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';

  constructor(
    private mbr: MbrService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private router: Router,
  ) {}

  ngOnInit() { this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;

    this.mbr.list(params).subscribe(r => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() { this.page = 1; this.load(); }

  onPage(e: { pageIndex: number; pageSize: number }) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  view(id: number) { this.router.navigate(['/qms/mbr', id]); }
  edit(id: number) { this.openProcessBuilder(id); }

  openProcessBuilder(id: number) {
    this.router.navigate(['/process-builder'], { queryParams: { mbrId: id } });
  }

  del(id: number) {
    if (!confirm('Delete this MBR?')) return;
    this.mbr.delete(id).subscribe({
      next: () => { this.snack.open('MBR deleted', '', { duration: 2000 }); this.load(); },
      error: e => this.snack.open(e.error?.message || 'Delete failed', '', { duration: 3000 }),
    });
  }

  statusClass(s: string) {
    const map: Record<string, string> = {
      draft: 'badge-secondary',
      under_review: 'badge-warning',
      approved: 'badge-success',
      obsolete: 'badge-danger',
    };
    return map[s] || 'badge-secondary';
  }
}
