import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BmrInstanceService } from '../../../service/bmr-instance.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-bmr-exec-list',
  templateUrl: './bmr-list.component.html',
  styleUrls: ['./bmr-list.component.scss'],
})
export class BmrExecListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';

  constructor(
    private bmrSvc: BmrInstanceService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private router: Router,
  ) {}

  ngOnInit() { this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    this.bmrSvc.list(params).subscribe(r => { this.items = r.items; this.total = r.total; });
  }

  onSearch() { this.page = 1; this.load(); }
  onPage(e: { pageIndex: number; pageSize: number }) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  open(id: number) { this.router.navigate(['/qms/bmr-execution', id]); }
  create() { this.router.navigate(['/qms/bmr-execution/new']); }

  statusClass(s: string) {
    const map: Record<string, string> = {
      draft: 'badge-secondary', in_progress: 'badge-info',
      under_review: 'badge-warning', completed: 'badge-success',
      rejected: 'badge-danger', cancelled: 'badge-danger',
    };
    return map[s] || 'badge-secondary';
  }
}
