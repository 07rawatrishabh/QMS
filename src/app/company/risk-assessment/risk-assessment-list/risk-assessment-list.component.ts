import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { ToastrService } from 'ngx-toastr';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';

interface RiskAssessment {
  id: number;
  risk_assessment_id: string;
  title: string;
  risk_type: string;
  risk_level: 'High' | 'Medium' | 'Low';
  action_due_date: string;
  status: 'Draft' | 'Review Submitted' | 'Under Review' | 'Approved' | 'Closed';
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

@Component({
  selector: 'app-risk-assessment-list',
  templateUrl: './risk-assessment-list.component.html',
  styleUrl: './risk-assessment-list.component.css',
})
export class RiskAssessmentListComponent implements OnInit {
  items: RiskAssessment[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';

  // E-sign
  signData: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  localData: any;

  GLOBAL_CONSTANT = GLOBAL_CONSTANT;

  constructor(
    private api: ApiService,
    private legacyApi: LegacyApiService,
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
    const params = { page: this.page, pageSize: this.pageSize, search: this.search || undefined };
    this.api.get<PagedResult<RiskAssessment>>('risk-assessments', params).subscribe({
      next: (res) => { this.items = res.items || []; this.total = res.total || 0; },
      error: (error: any) => {
        this.items = [];
        this.total = 0;
        this.toastr.error(error.error?.message || 'Unable to load risk assessments.');
      },
    });
  }

  onPage(event: any) { this.page = event.pageIndex + 1; this.pageSize = event.pageSize; this.load(); }

  del(id: number) {
    if (!confirm('Delete this risk assessment?')) return;
    this.api.delete(`risk-assessments/${id}`).subscribe({
      next: () => { this.toastr.success('Deleted'); this.load(); },
      error: (error: any) => this.toastr.error(error.error?.message || 'Unable to delete.'),
    });
  }

  getRiskLevelClass(level: string): string {
    const map: Record<string, string> = { High: 'risk-high', Medium: 'risk-medium', Low: 'risk-low' };
    return map[level] || '';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      Draft: 'status-draft',
      'Under Review': 'status-under-review',
      'Review Submitted': 'status-under-review',
      Approved: 'status-approved',
      Closed: 'status-closed',
    };
    return map[status] || '';
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.RISK_ASSESSMENT,  // 608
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
