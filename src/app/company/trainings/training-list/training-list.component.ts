import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../service/api.service';
import { Training } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
@Component({
  selector: 'app-training-list',
  templateUrl: './training-list.component.html',
  styleUrls: ['./training-list.component.css']
})
export class TrainingListComponent implements OnInit {
  items: Training[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';
  myAssignments: any[] = [];

  signData: any = null;

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}

  ngOnInit() { this.load(); }

  getStatusClass(status: string): string {
    if (!status) return '';
    const s = status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `status-${s}`;
  }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<PagedResult<Training>>('trainings', params).subscribe((r) => {
      this.items = this.sortByCreatedAtDesc(r.items || []);
      this.total = r.total;
    });
    this.loadMyAssignments();
  }

  private sortByCreatedAtDesc(items: Training[]): Training[] {
    return [...items].sort((a: any, b: any) => {
      const aDate = new Date(a?.createdAt || a?.date || 0).getTime();
      const bDate = new Date(b?.createdAt || b?.date || 0).getTime();
      return bDate - aDate;
    });
  }

  loadMyAssignments() {
    this.api.get<any[]>('trainings/my-assignments').subscribe(res => {
      this.myAssignments = res;
    });
  }

  isAssigned(trainingId: number) {
    return this.myAssignments.some(a => a.training_id === trainingId);
  }

  getAssignment(trainingId: number) {
    return this.myAssignments.find(a => a.training_id === trainingId);
  }

  startTraining(trainingId: number) {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;
    this.api.post(`trainings/${trainingId}/progress/${userId}`, {}).subscribe({
      next: () => {
        this.snack.open('Training Started', '', { duration: 2000 });
        this.load();
      }
    });
  }

  finishTraining(trainingId: number) {
    const userId = this.auth.currentUser()?.id;
    if (!userId) return;
    this.api.post(`trainings/${trainingId}/complete/${userId}`, { passed: true, score: 100 }).subscribe({
      next: () => {
        this.snack.open('Training Finished', '', { duration: 2000 });
        this.load();
      }
    });
  }

  onSearch() { this.page = 1; this.load(); }

  onPageEvent(p: number) {
    this.page = p;
    this.load();
  }

  del(id: number) {
    if (!confirm('Delete?')) return;
    this.api.delete(`trainings/${id}`).subscribe({
      next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); },
    });
  }

  openEsignModal(item: any): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.TRAININGS,
      process_id: item.history_id || item.pendingesignId,
    };
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.load();
  }
}
