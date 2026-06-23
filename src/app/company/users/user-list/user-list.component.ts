import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { User } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {
  items: User[] = [];
  cols = ['employee_code', 'email', 'name', 'location_name', 'roles', 'is_active', 'actions'];
  total = 0;
  pageSize = 10;
  pageIndex = 0;
  search = '';

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.load();
  }

  load() {
    const params: any = { page: this.pageIndex + 1, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    this.api.get<any>('users', params).subscribe((response) => {
      this.total = response.total;
      this.items = response.items;
    });
  }

  onSearch() {
    this.pageIndex = 0;
    this.load();
  }

  onPage(event: any) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.load();
  }

  del(id: number) {
    if (!confirm('Delete user?')) return;
    this.api.delete(`users/${id}`).subscribe({
      next: () => {
        this.snack.open('Deleted', '', { duration: 2000 });
        this.load();
      },
    });
  }
}
