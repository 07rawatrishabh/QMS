import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService, PagedResult } from '../../../service/api.service';
import { Risk } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-risk-list',
  templateUrl: './risk-list.component.html',
})
export class RiskListComponent implements OnInit {
  items: Risk[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  cols = ['risk_id', 'title', 'likelihood', 'impact', 'status', 'actions'];
  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}
  ngOnInit() { this.load(); }
  load() { this.api.get<PagedResult<Risk>>('risks', { page: this.page, pageSize: this.pageSize, search: this.search }).subscribe((response) => { this.items = response.items; this.total = response.total; }); }
  onPage(event: any) { this.page = event.pageIndex + 1; this.pageSize = event.pageSize; this.load(); }
  action(id: number, endpoint: string) {
    this.api.postAction(`risks/${id}/${endpoint}`).subscribe({
      next: (response: any) => { this.snack.open(response?.message || 'Updated', '', { duration: 2500 }); this.load(); },
      error: (error: any) => { this.snack.open(error.error?.message || 'Error', '', { duration: 3000 }); },
    });
  }
  del(id: number) { if (!confirm('Delete?')) return; this.api.delete(`risks/${id}`).subscribe({ next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); } }); }
}
