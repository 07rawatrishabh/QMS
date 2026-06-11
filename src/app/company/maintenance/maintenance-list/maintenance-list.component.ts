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
import { DatePipe } from '@angular/common';
import { ApiService, PagedResult } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { MaintenanceRecord } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-maintenance-list',
  templateUrl: './maintenance-list.component.html',
  styleUrls: ['./maintenance-list.component.css'],
})
export class MaintenanceListComponent implements OnInit {
  items: MaintenanceRecord[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';
  typeFilter = '';
  priorityFilter = '';
  statuses = ['Scheduled', 'Overdue', 'ImpactSafety', 'GmpControls', 'Execution', 'QAReview', 'OnHold', 'Completed', 'Cancelled'];

  readonly STATUS_LABELS: Record<string, string> = {
    Scheduled:    'Scheduled',
    Overdue:      'Overdue',
    ImpactSafety: 'Impact & Safety',
    GmpControls:  'GMP Controls',
    Execution:    'Execution',
    QAReview:     'QA Review',
    OnHold:       'On Hold',
    Completed:    'Completed',
    Cancelled:    'Cancelled',
  };

  // E-sign
  signData: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  localData: any;

  // Expose to template
  GLOBAL_CONSTANT = GLOBAL_CONSTANT;

  statusLabel(s: string): string { return this.STATUS_LABELS[s] ?? s; }

  getStatusClass(status: string): string {
    if (!status) return '';
    const statusMap: Record<string, string> = {
      ImpactSafety: 'status-impact-safety',
      GmpControls:  'status-gmp-controls',
      Execution:    'status-execution',
      QAReview:     'status-qa-review',
      Scheduled:    'status-pending',
      Overdue:      'status-high',
      OnHold:       'status-draft',
      Completed:    'status-completed',
      Cancelled:    'status-closed',
    };
    return statusMap[status] || 'status-' + status.toLowerCase();
  }

  canEdit(status: string): boolean { return status === 'Scheduled' || status === 'Overdue'; }
  types = ['Preventive', 'Corrective', 'Breakdown', 'Calibration', 'Inspection', 'Cleaning', 'Validation Support'];
  priorities = ['Low', 'Medium', 'High', 'Critical'];

  constructor(
    private api: ApiService,
    private legacyApi: LegacyApiService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private toastr: ToastrService,
    private localStorageService: LocalService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.load();
  }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize, search: this.search };
    if (this.statusFilter)   params.status   = this.statusFilter;
    if (this.typeFilter)     params.type     = this.typeFilter;
    if (this.priorityFilter) params.priority = this.priorityFilter;

    this.api.get<PagedResult<MaintenanceRecord>>('maintenance', params).subscribe((response) => {
      this.items = response.items;
      this.total = response.total;
    });
  }

  onFilterChange() { this.page = 1; this.load(); }
  onPage(event: any) { this.page = event.pageIndex + 1; this.pageSize = event.pageSize; this.load(); }

  del(id: number) {
    if (!confirm('Delete?')) return;
    this.api.delete(`maintenance/${id}`).subscribe({
      next: () => { this.toastr.success('Deleted'); this.load(); },
      error: (e: any) => this.toastr.error(e.error?.message || 'Error'),
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.MAINTENANCE,  // 606
      process_id: processId,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.load();
  }

  // ── Module Access ────────────────────────────────────────────────────────────

  getEsignAccessModules(): void {
    this.legacyApi.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
      (response: any) => {
        const body = response?.body ?? response;
        if (body?.success == 1) {
          this.permittedModulesList = body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.feature_id || m.id);
        }
      },
      (error: any) => console.error(error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }
}
