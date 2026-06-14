import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { AuthService } from '../../../../service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LocalService } from '../../../../service/storage/local.service';
import { ENDPOINTS } from '../../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../../globalConstant';
import { environment } from '../../../../../environments/environment';

interface Incident {
  id: number;
  incident_id: string;
  incident_title: string;
  incident_type: string;
  severity: string;
  department: string;
  incident_datetime: string;
  assigned_to: string;
  status: string;
  esign_status?: number;
  pending_esign?: boolean;
  pendingesignId?: string;
}

@Component({
  selector: 'app-incident-list',
  templateUrl: './incident-list.component.html',
  styleUrl: './incident-list.component.css',
})
export class IncidentListComponent implements OnInit {
  items: Incident[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';
  severityFilter = '';

  statuses  = ['Open', 'Under Investigation', 'Pending Closure', 'Closed'];
  severities = ['Critical', 'Major', 'Minor'];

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
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search)         params.search   = this.search;
    if (this.statusFilter)   params.status   = this.statusFilter;
    if (this.severityFilter) params.severity = this.severityFilter;

    this.api.get<PagedResult<Incident>>('incidents', params).subscribe((response) => {
      this.items = response.items;
      this.total = response.total;
    });
  }

  onFilterChange() { this.page = 1; this.load(); }
  onPage(event: any) { this.page = event.pageIndex + 1; this.pageSize = event.pageSize; this.load(); }

  del(id: number) {
    if (!confirm('Delete this incident?')) return;
    this.api.delete(`incidents/${id}`).subscribe({
      next: () => { this.toastr.success('Deleted'); this.load(); },
      error: (e: any) => this.toastr.error(e.error?.message || 'Error'),
    });
  }

  getSeverityClass(severity: string): string {
    const map: Record<string, string> = {
      Critical: 'sev-critical',
      Major:    'sev-major',
      Minor:    'sev-minor',
    };
    return map[severity] || '';
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.INCIDENT_MANAGEMENT,  // 607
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
