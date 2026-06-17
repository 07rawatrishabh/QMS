import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { ApiService, PagedResult } from '../../../service/api.service';
import { ApiService as ErpApiService } from 'src/app/service/api-service/api-service.service';
import { AppDocument } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';

const SOP_STATUSES: Array<AppDocument['status']> = ['Draft', 'UnderReview', 'Approved', 'Effective', 'Obsolete', 'Rejected'];

@Component({
  selector: 'app-sop-list',
  templateUrl: './sop-list.component.html',
  styleUrl: './sop-list.component.scss',
})
export class SopListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  statusFilter = '';
  readonly statusOptions = SOP_STATUSES;

  // ── E-Sign ──────────────────────────────────────────────────────────────────
  signData: any = null;
  permittedModulesList: any[] = [];
  moduleIds: number[] = [];
  localData: any;
  // ────────────────────────────────────────────────────────────────────────────

  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar,
    private erpApi: ErpApiService, private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit() { this.getEsignAccessModules(); this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search) params.search = this.search;
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<PagedResult<any>>('sops', params).subscribe((r) => {
      this.items = r.items;
      this.total = r.total;
    });
  }

  onSearch() { this.page = 1; this.load(); }

  onPage(e: { pageIndex: number; pageSize: number }) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
  }

  approve(id: number) {
    this.api.postAction(`sops/${id}/approve`).subscribe({
      next: (response: any) => { this.snack.open(response?.message || 'Updated', '', { duration: 2500 }); this.load(); },
    });
  }

  del(id: number) {
    if (!confirm('Delete?')) return;
    this.api.delete(`sops/${id}`).subscribe({
      next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); },
    });
  }

  // ── E-Sign helpers ───────────────────────────────────────────────────────────
  getEsignAccessModules() {
    this.erpApi.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
      (response: any) => {
        if (response.status === 200 && response.body.success == 1) {
          this.permittedModulesList = response.body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
        }
      },
      (error) => console.error(error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds?.length) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

  getPendingSignatureDetails(pendingesignId: string) {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.SOPS,
      process_id: pendingesignId,
    };
  }

  onModalClosed(_event: any) {
    this.signData = null;
    this.load();
  }
  // ─────────────────────────────────────────────────────────────────────────────

  statusLabel(status?: string) {
    const labels: Record<string, string> = {
      Draft: 'Draft',
      UnderReview: 'Under Review',
      Approved: 'Approved',
      Effective: 'Effective',
      Obsolete: 'Obsolete',
      Rejected: 'Rejected',
    };
    return labels[status || ''] || status || 'Draft';
  }

  getStatusClass(status: string) {
    if (!status) return '';
    return 'status-' + status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  yesNo(value?: boolean) {
    return value ? 'Yes' : 'No';
  }

  personLabel(primary?: string, fallback?: string) {
    return primary || fallback || '-';
  }

  formatUser(value: any): string {
    if (!value) return '-';
    
    // If it's a string, try to parse it as JSON first
    if (typeof value === 'string') {
      if (value.startsWith('[') || value.startsWith('{')) {
        try {
          const parsed = JSON.parse(value);
          return this.formatUser(parsed);
        } catch (e) {
          return value;
        }
      }
      return value;
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return '-';
      return value.map((v: any) => {
        if (typeof v === 'object' && v !== null) {
          return v.label || v.name || v.value || JSON.stringify(v);
        }
        return String(v);
      }).join(', ');
    }

    if (typeof value === 'object' && value !== null) {
      return value.label || value.name || value.value || JSON.stringify(value);
    }

    return String(value);
  }
}
