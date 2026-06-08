import { Component, OnInit, Pipe, PipeTransform } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '../../../components/pagination/pagination.component';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService, PagedResult } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

interface OosOotSummary {
  id: string;
  event_id: string;
  event_type: string;
  title: string;
  batch_no: string;
  test_name: string;
  observed_result: number;
  specification_min: number | null;
  specification_max: number | null;
  specification_unit: string;
  result_unit: string;
  analyst_name: string;
  date_of_analysis: string;
  severity: string;
  product_name: string;
  status: string;
  pending_esign: boolean;
  pendingesignId: string;
  esign_status: number;
}

@Pipe({ name: 'statusLabel',})
export class StatusLabelPipe implements PipeTransform {
  private readonly map: Record<string, string> = {
    Draft: 'Draft',
    Phase1Investigation: 'Phase I Investigation',
    Phase2Investigation: 'Phase II Investigation',
    PendingApproval: 'Pending Approval',
    Closed: 'Closed',
    Invalidated: 'Invalidated',
  };

  transform(value: string) {
    return this.map[value] ?? value;
  }
}

@Component({
  selector: 'app-oos-oot-list',
  templateUrl: './oos-oot-list.component.html',
  styleUrl: './oos-oot-list.component.css',
})
export class OosOotListComponent implements OnInit {
  items: OosOotSummary[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  filterType = '';
  filterStatus = '';
  statuses = ['Draft', 'Phase1Investigation', 'Phase2Investigation', 'PendingApproval', 'Closed', 'Invalidated'];
  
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
    public auth: AuthService, 
    private toastr: ToastrService,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.load();
  }

  load() {
    this.api.get<PagedResult<OosOotSummary>>('oos-oot', {
      page: this.page,
      pageSize: this.pageSize,
      search: this.search || undefined,
      event_type: this.filterType || undefined,
      status: this.filterStatus || undefined,
    }).subscribe((response) => {
      this.items = response.items;
      this.total = response.total;
    });
  }

  onPage(event: any) {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.load();
  }

  getSeverityClass(severity: string): string {
    const s = (severity || '').toLowerCase();
    return `sev-${s}`;
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    const statusMap: Record<string, string> = {
      Phase1Investigation: 'status-phase-1-investigation',
      Phase2Investigation: 'status-phase-2-investigation',
      PendingApproval: 'status-pending-approval',
      Draft: 'status-draft',
      Closed: 'status-closed',
      Invalidated: 'status-invalidated'
    };
    return statusMap[status] || 'status-' + status.toLowerCase().replace(/ /g, '-');
  }

  del(id: string) {
    if (!confirm('Delete this event?')) return;
    this.api.delete(`oos-oot/${id}`).subscribe({
      next: () => {
        this.toastr.success('Deleted');
        this.load();
      },
      error: (error: any) => this.toastr.error(error.error?.message || 'Error'),
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.OOS_OOT,  // 603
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
    this.api.getFromRoot(ENDPOINTS.controlPanel.getPermittedModule).subscribe(
      (response: any) => {
        const body = response.body ?? response;
        if (body.success == 1) {
          this.permittedModulesList = body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.feature_id || m.id);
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
