import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-deviation-list',
  templateUrl: './deviation-list.component.html',
  styleUrls: ['./deviation-list.component.css']
})
export class DeviationListComponent implements OnInit {

  items: any[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  loader = false;

  // E-sign
  signData: any = null;
  currentRecordId: string | null = null;
  processId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  localData: any;

  // Expose to template
  GLOBAL_CONSTANT = GLOBAL_CONSTANT;

  constructor(
    private apiService: ApiService,
    private router: Router,
    private toastr: ToastrService,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit(): void {
    this.getEsignAccessModules();
    this.load();
  }

  load(): void {
    this.loader = true;
    const params = `page=${this.page}&pageSize=${this.pageSize}${this.search ? '&search=' + encodeURIComponent(this.search) : ''}`;
    this.apiService.get(`api/v1/deviations?${params}`, true).subscribe(
      (res: any) => {
        this.loader = false;
        const body = res?.body ?? res;
        this.items = body?.items ?? body?.data ?? [];
        this.total = body?.total ?? this.items.length;
      },
      (err) => {
        this.loader = false;
        this.toastr.error('Failed to load deviations.', 'Error');
        console.error(err);
      }
    );
  }

  onPage(event: any): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.load();
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    const s = status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `status-${s}`;
  }

  del(id: number): void {
    if (!confirm('Are you sure you want to delete this deviation?')) return;
    this.apiService.delete(`api/v1/deviations/${id}`, true).subscribe(
      () => {
        this.toastr.success('Deviation deleted successfully.');
        this.load();
      },
      () => this.toastr.error('Failed to delete deviation.', 'Error')
    );
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.DEVIATIONS,  // 600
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
    this.apiService.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
      (response: any) => {
        if (response.status == 200 && response.body.success == 1) {
          this.permittedModulesList = response.body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.id);
        }
      },
      (error) => console.error(error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }
}
