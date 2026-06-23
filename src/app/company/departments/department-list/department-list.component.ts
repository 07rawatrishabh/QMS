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
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { Department, Location } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-department-list',
  templateUrl: './department-list.component.html',
})
export class DepartmentListComponent implements OnInit {
  items: Department[] = [];
  locations: Location[] = [];
  cols = ['department_id', 'name', 'location_name', 'department_type', 'head', 'status', 'actions'];
  total = 0;
  pageSize = 10;
  pageIndex = 0;
  search = '';
  statusFilter = '';
  locationFilter = '';

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.api.get<any>('locations', { pageSize: 1000 }).subscribe((res) => (this.locations = res.items ?? res));
    this.load();
  }

  load() {
    const params: any = { page: this.pageIndex + 1, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.locationFilter) params.location_id = this.locationFilter;
    this.api.get<any>('departments', params).subscribe((response) => {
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
    if (!confirm('Delete?')) return;
    this.api.delete(`departments/${id}`).subscribe({
      next: () => {
        this.snack.open('Deleted', '', { duration: 2000 });
        this.load();
      },
    });
  }
}
