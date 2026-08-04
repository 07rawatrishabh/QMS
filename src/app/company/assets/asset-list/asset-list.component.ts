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
import { Asset } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-asset-list',
  templateUrl: './asset-list.component.html',
  styleUrls: ['./asset-list.component.css']
})
export class AssetListComponent implements OnInit {
  items: Asset[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  cols = ['asset_id', 'name', 'equipment_type', 'location_name', 'qualification_status', 'status', 'actions'];

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.get<PagedResult<Asset>>('assets', { page: this.page, pageSize: this.pageSize, search: this.search }).subscribe((response) => {
      this.items = response.items;
      this.total = response.total;
    });
  }

  onPage(event: any) {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.load();
  }

  approve(id: number) {
    this.api.postAction(`assets/${id}/approve`).subscribe({
      next: () => {
        this.snack.open('Approved', '', { duration: 2000 });
        this.load();
      },
    });
  }

  del(id: number) {
    if (!confirm('Delete?')) return;
    this.api.delete(`assets/${id}`).subscribe({
      next: () => {
        this.snack.open('Deleted', '', { duration: 2000 });
        this.load();
      },
    });
  }
}
