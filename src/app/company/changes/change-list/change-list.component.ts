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
import { ApiService } from '../../../service/api-service/api-service.service';
import { Change } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-change-list',
  templateUrl: './change-list.component.html',
  styleUrls: ['./change-list.component.css']
})
export class ChangeListComponent implements OnInit {
  items: Change[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  search = '';
  cols = ['change_id', 'title', 'proposed_by', 'status', 'actions'];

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
    private localStorageService: LocalService,
    private router: Router
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.load();
  }

  load() {
    const params = `?page=${this.page}&pageSize=${this.pageSize}${this.search ? '&search=' + encodeURIComponent(this.search) : ''}`;
    this.api.get(`api/v1/changes${params}`, true).subscribe((response: any) => {
      const body = response.body ?? response;
      this.items = body.items || body.data || [];
      this.total = body.total || this.items.length;
    });
  }

  onPage(event: any) { this.page = event.pageIndex + 1; this.pageSize = event.pageSize; this.load(); }

  getStatusClass(status: string): string {
    if (!status) return '';
    const s = status.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `status-${s}`;
  }

  del(id: number) {
    if (!confirm('Delete?')) return;
    this.api.delete(`api/v1/changes/${id}`, true).subscribe({ next: () => { this.toastr.success('Deleted'); this.load(); } });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.CHANGE_CONTROL,  // 602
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
    this.api.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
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
