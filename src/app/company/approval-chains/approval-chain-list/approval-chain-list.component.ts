import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-approval-chain-list',
  templateUrl: './approval-chain-list.component.html',
  styleUrl: './approval-chain-list.component.css',
})
export class ApprovalChainListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  moduleFilter = '';

  modules = ['Deviation', 'CAPA', 'Change Control', 'Complaint', 'Risk', 'Audit', 'Quality Event'];

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() { this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.moduleFilter) params.module = this.moduleFilter;
    this.api.get<PagedResult<any>>('approval-chains', params).subscribe((r) => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() { this.page = 1; this.load(); }

  onPage(e: any) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  del(id: number) {
    if (!confirm('Delete this approval chain?')) return;
    this.api.delete(`approval-chains/${id}`).subscribe({
      next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); },
    });
  }
}
