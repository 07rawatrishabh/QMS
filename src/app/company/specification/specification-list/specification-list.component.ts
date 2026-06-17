import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService, PagedResult } from '../../../service/api.service';
import { ApiService as ErpApiService } from 'src/app/service/api-service/api-service.service';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-specification-list',
  templateUrl: './specification-list.component.html',
  styleUrls: ['./specification-list.component.scss']
})
export class SpecificationListComponent implements OnInit {
  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  filterType = '';
  filterStatus = '';

  // ── E-Sign ──────────────────────────────────────────────────────────────────
  signData: any = null;
  permittedModulesList: any[] = [];
  moduleIds: number[] = [];
  localData: any;
  // ────────────────────────────────────────────────────────────────────────────

  constructor(private api: ApiService, private erpApi: ErpApiService,
    private router: Router, private snack: MatSnackBar,
    private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit(): void { this.getEsignAccessModules(); this.load(); }

  load() {
    const params: any = { page: this.page, pageSize: this.pageSize };
    if (this.search)       params.search    = this.search;
    if (this.filterType)   params.spec_type = this.filterType;
    if (this.filterStatus) params.status    = this.filterStatus;

    this.api.get<PagedResult<any>>('specifications', params).subscribe({
      next: (r: any) => {
        this.items = r.items ?? [];
        this.total = r.total ?? 0;
      },
      error: () => { this.items = []; this.total = 0; }
    });
  }

  onSearch()  { this.page = 1; this.load(); }
  onPage(e: { pageIndex: number; pageSize: number }) {
    this.page = e.pageIndex + 1;
    this.pageSize = e.pageSize;
    this.load();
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
      feature_id: GLOBAL_CONSTANT.FEATURES.SPECIFICATIONS,
      process_id: pendingesignId,
    };
  }

  onModalClosed(_event: any) {
    this.signData = null;
    this.load();
  }
  // ─────────────────────────────────────────────────────────────────────────────

  getSpecTypeLabel(type: string): string {
    const labels: Record<string, string> = { RM: 'Raw Material', PM: 'Packaging Material', IP: 'In-Process', FG: 'Finished Goods' };
    return labels[type] || type;
  }

  getStatusClass(status: string): string {
    return 'status-' + (status || '').toLowerCase().replace(/[\s_]+/g, '-');
  }

  viewSpec(id: any)   { this.router.navigate([`/qms/specifications/${id}/view`]); }
  editSpec(id: any)   { this.router.navigate([`/qms/specifications/${id}/edit`]); }

  createVersion(id: any) {
    this.api.post<any>(`specifications/${id}/new-version`, {}).subscribe({
      next: () => { this.snack.open('New version created', '', { duration: 2000 }); this.load(); },
      error: (e) => this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }),
    });
  }

  obsoleteModalOpen = false;
  selectedSpecId: any = null;

  obsoleteSpec(id: any) {
    this.selectedSpecId = id;
    this.obsoleteModalOpen = true;
  }

  confirmObsolete() {
    if (!this.selectedSpecId) return;
    this.api.postAction<any>(`specifications/${this.selectedSpecId}/obsolete`).subscribe({
      next: () => { 
        this.snack.open('Marked as Obsolete', '', { duration: 2000 }); 
        this.obsoleteModalOpen = false;
        this.selectedSpecId = null;
        this.load(); 
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.obsoleteModalOpen = false;
        this.selectedSpecId = null;
      }
    });
  }
}
