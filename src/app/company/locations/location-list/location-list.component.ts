import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { Location } from '../../../models';

@Component({
  selector: 'app-location-list',
  templateUrl: './location-list.component.html',
})
export class LocationListComponent implements OnInit {
  items: Location[] = [];
  search = '';
  cols = ['location_id', 'name', 'parent_location_name', 'location_type', 'storage_condition', 'status', 'actions'];

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.get<any>('locations', { pageSize: 1000, search: this.search }).subscribe((res) => (this.items = res.items ?? res));
  }

  del(id: number) {
    if (!confirm('Delete this location?')) return;
    this.api.delete(`locations/${id}`).subscribe({
      next: () => {
        this.snack.open('Deleted', '', { duration: 2000 });
        this.load();
      },
    });
  }
}
