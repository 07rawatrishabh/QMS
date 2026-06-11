import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { Audit } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { ToastrService } from 'ngx-toastr';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-audit-list',
  templateUrl: './audit-list.component.html',
  styleUrl: './audit-list.component.scss',
})
export class AuditListComponent implements OnInit {
  items: Audit[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';

  statuses = ['', 'Planned', 'In Progress', 'Completed', 'Closed', 'Approved'];

  // E-sign
  signData: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  localData: any;

  // Expose to template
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
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<PagedResult<Audit>>('audits', params).subscribe(r => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() { this.page = 1; this.load(); }
  onPage(e: any) { this.page = e.pageIndex + 1; this.pageSize = e.pageSize; this.load(); }

  getStatusClass(status: string): string {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/ /g, '-');
  }

  action(id: number, endpoint: string) {
    this.api.postAction(`audits/${id}/${endpoint}`).subscribe({
      next: (r: any) => { this.snack.open(r?.message || 'Updated', '', { duration: 2500 }); this.load(); },
      error: (e: any) => { this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }); },
    });
  }

  del(id: number) {
    if (!confirm('Delete this audit and all its findings?')) return;
    this.api.delete(`audits/${id}`).subscribe({
      next: () => { this.toastr.success('Deleted'); this.load(); },
      error: (e: any) => this.toastr.error(e.error?.message || 'Error'),
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.AUDIT_MANAGEMENT,  // 605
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
