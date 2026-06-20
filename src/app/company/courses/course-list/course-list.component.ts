import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService, PagedResult } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-course-list',
  templateUrl: './course-list.component.html',
  styleUrls: ['./course-list.component.css']
})
export class CourseListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  loading = false;
  signData: any = null;

  constructor(
    private api: ApiService,
    public auth: AuthService,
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

    this.api.get<PagedResult<any>>('courses', params).subscribe({
      next: (r) => {
        this.items = r.items ?? [];
        this.total = r.total || this.items.length;
        this.loading = false;
      },
      error: () => this.loading = false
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

  del(id: number) {
    if (!confirm('Are you sure you want to delete this course?')) return;
    this.api.delete(`courses/${id}`).subscribe({
      next: () => {
        this.snack.open('Course deleted successfully', '', { duration: 2000 });
        this.load();
      }
    });
  }

  openEsignModal(copy: any): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.COURSE_MASTER,
      process_id: copy.history_id || copy.pendingesignId,
    };
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.load();
  }
}
