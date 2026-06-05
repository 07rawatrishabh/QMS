import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';

@Component({
  selector: 'app-capa-form',
  templateUrl: './capa-form.component.html',
})
export class CapaFormComponent implements OnInit {
  form: FormGroup;
  loading = false;
  products: any[] = [];
  id: string | null = null;
  isEdit = false;
  returnTo = '/qms/capas';

  // E-sign
  signData: any = null;
  processId: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  esign_status: any = 1;
  localData: any;

  sourcetypes = ['Deviation', 'Audit', 'Complaint', 'Risk', 'Quality Event', 'Customer Feedback', 'Internal Observation'];
  sourceTypeList = this.sourcetypes.map(s => ({ id: s, itemName: s }));
  sourceNumbers: { id: number; code: string; title: string; product_id: number | null }[] = [];
  sourceNumberList: any[] = [];
  productList: any[] = [];
  checkedByList: any[] = [];
  sourceLoading = false;
  showSourceDropdown = false;
  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  private readonly sourceTypeMap: Record<string, { endpoint: string; codeField: string }> = {
    'Deviation':   { endpoint: 'deviations',     codeField: 'deviation_id' },
    'Audit':       { endpoint: 'audits',          codeField: 'audit_id' },
    'Complaint':   { endpoint: 'complaints',      codeField: 'complaint_id' },
    'Risk':        { endpoint: 'risks',           codeField: 'risk_id' },
    'Quality Event': { endpoint: 'quality-events', codeField: 'event_id' },
  };

  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) {
      ctrl.patchValue(s.field === 'checked_by' ? this.toCheckedBySelection(s.value) : s.value);
    }
  }

  constructor(private fb: FormBuilder, private api: ApiService, private legacyApi: LegacyApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar, private toastr: ToastrService, private localStorageService: LocalService, private aiService: AiAssistantService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      title: ['', Validators.required],
      owner: ['', Validators.required],
      source_type: ['', Validators.required],
      source_no: ['', Validators.required],
      product_id: [null],
      due_date: ['', Validators.required],
      root_cause: ['', Validators.required],
      corrective_action: ['', Validators.required],
      preventive_action: ['', Validators.required],
      checked_by: ['', Validators.required],
      effectiveness_check: [''],
      deviation_id: [null],
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.api.getFromRoot<any>('company/product/esign').subscribe((response) => {
      this.products = response?.data ?? response?.items ?? response ?? [];
      this.productList = this.products.map((p: any) => ({
        id: p.id ?? p.product_id,
        itemName: p.name || p.product_name || p.product_id || `Product ${p.id}`,
      }));
    });
    this.loadCheckedByUsers();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.returnTo = this.route.snapshot.queryParamMap.get('return_to') || '/qms/capas';

    this.form.get('source_type')!.valueChanges.subscribe((typeVal: any) => {
      const type = Array.isArray(typeVal) && typeVal.length > 0 ? typeVal[0].id : typeVal;
      if (type && typeof type === 'string') this.loadSourceNumbers(type, true);
    });

    this.form.get('source_no')!.valueChanges.subscribe((codeVal: any) => {
      const code = Array.isArray(codeVal) && codeVal.length > 0 ? codeVal[0].id : codeVal;
      const match = this.sourceNumbers.find(s => s.code === code);
      if (match && match.product_id) {
        const pMatch = this.products.find(p => p.id === match.product_id);
        if (pMatch) {
          this.form.get('product_id')!.setValue([{ id: pMatch.id, itemName: pMatch.name }], { emitEvent: false });
        }
      }
    });

    if (this.isEdit) {
      this.api.get<any>(`capas/${this.id}`).subscribe((item) => {
        const payload = { ...item, due_date: item.due_date ? item.due_date.substring(0, 10) : '' };
        if (item.source_type) payload.source_type = [{ id: item.source_type, itemName: item.source_type }];
        if (item.source_no) payload.source_no = [{ id: item.source_no, itemName: item.source_no }];
        if (item.product_id) {
          payload.product_id = [{ id: item.product_id, itemName: `Product ${item.product_id}` }]; // Will bind even if products not loaded yet
        }
        if (item.checked_by) payload.checked_by = this.toCheckedBySelection(item.checked_by);
        this.form.patchValue(payload);
        if (item.source_type && this.sourceTypeMap[item.source_type]) {
          this.loadSourceNumbers(item.source_type, false);
        }
      });
    } else {
      // Pre-fill from query params (including audit finding linkage)
      const qp = this.route.snapshot.queryParamMap;
      if (qp.has('source_type')) {
        const prefill: any = {};
        if (qp.get('title')) prefill.title = qp.get('title');
        if (qp.get('source_type')) prefill.source_type = [{ id: qp.get('source_type'), itemName: qp.get('source_type') }];
        if (qp.get('source_no')) prefill.source_no = [{ id: qp.get('source_no'), itemName: qp.get('source_no') }];
        if (qp.get('product_id')) {
          const productId = Number(qp.get('product_id'));
          if (productId > 0) prefill.product_id = [{ id: productId, itemName: `Product ${productId}` }];
        }
        if (qp.get('root_cause')) prefill.root_cause = qp.get('root_cause');
        if (qp.get('owner')) prefill.owner = qp.get('owner');
        if (qp.get('deviation_id')) prefill.deviation_id = Number(qp.get('deviation_id'));
        
        // Store audit finding linkage for backend
        if (qp.get('audit_id')) this.form.addControl('audit_id', this.fb.control(Number(qp.get('audit_id'))));
        if (qp.get('audit_finding_id')) this.form.addControl('audit_finding_id', this.fb.control(Number(qp.get('audit_finding_id'))));
        
        this.form.patchValue(prefill, { emitEvent: false });
        if (prefill.source_type) {
          this.loadSourceNumbers(prefill.source_type[0].id, false);
        }
      }
    }
  }

  private loadCheckedByUsers() {
    this.api.getFromRoot<any>('company/businessuser/esign').subscribe({
      next: (res) => {
        this.checkedByList = this.extractUsers(res).map((user: any) => {
          const name = this.getUserDisplayName(user);
          return { id: name, itemName: name };
        });
      },
      error: () => {
        this.checkedByList = [];
        this.snack.open('Unable to load checked by users', '', { duration: 3000 });
      }
    });
  }

  private extractUsers(response: any): any[] {
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.body?.data)) return response.body.data;
    if (Array.isArray(response?.items)) return response.items;
    return Array.isArray(response) ? response : [];
  }

  private getUserDisplayName(user: any): string {
    const name =
      user.name ||
      user.user_name ||
      user.employee_name ||
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      user.email ||
      `User ${user.id}`;
    const employeeCode = user.employee_code || user.random_id || '';
    return employeeCode ? `${name} (${employeeCode})` : name;
  }

  private toCheckedBySelection(value: any): any[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'object') {
      const name = value.itemName || value.name || value.user_name || value.employee_name || value.email || value.id;
      return name ? [{ id: name, itemName: name }] : [];
    }
    return [{ id: value, itemName: value }];
  }

  loadSourceNumbers(type: string, resetSourceNo: boolean) {
    this.sourceNumbers = [];
    if (resetSourceNo) this.form.get('source_no')?.setValue('', { emitEvent: false });
    const mapping = this.sourceTypeMap[type];
    if (!mapping) {
      this.showSourceDropdown = false;
      return;
    }
    this.showSourceDropdown = true;
    this.sourceLoading = true;
    this.api.get<any>(mapping.endpoint, { pageSize: 1000 }).subscribe({
      next: (res) => {
        const items = res.items ?? res;
        this.sourceNumbers = items.map((item: any) => ({
          id: item.id,
          code: item[mapping.codeField],
          title: item.title || item.name || '',
          product_id: item.product_id ?? null,
        }));
        this.sourceNumberList = this.sourceNumbers.map(s => ({ id: s.code, itemName: `${s.code} — ${s.title}` }));
        this.sourceLoading = false;
      },
      error: () => { this.sourceLoading = false; },
    });
  }

  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.toastr.error('Please fill all required fields');
      return;
    }
    this.loading = true;

    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.CAPAS)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const payload = { ...this.form.value, esign_status: this.esign_status };
    for (const key of Object.keys(payload)) {
      if (key === 'esign_status') continue;
      if (Array.isArray(payload[key]) && payload[key].length > 0 && payload[key][0].id !== undefined) {
        payload[key] = payload[key][0].id;
      } else if (Array.isArray(payload[key]) && payload[key].length === 0) {
        payload[key] = null;
      }
    }

    const req = this.isEdit ? this.api.put(`capas/${this.id}`, payload) : this.api.post('capas', payload);
    req.subscribe({
      next: (response: any) => {
        this.loading = false;
        const body = response?.body ?? response;
        this.toastr.success(this.isEdit ? 'CAPA updated successfully.' : 'CAPA created successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.CAPAS) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          this.router.navigate(['/qms/capas', body.data?.id || body.id || this.id]);
        }
      },
      error: (error: any) => {
        this.toastr.error(error.error?.message || 'Error saving CAPA.');
        this.loading = false;
      }
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.CAPAS,  // 601
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/capas']);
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

  goBack() {
    this.router.navigateByUrl(this.returnTo);
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      'title': 'Title',
      'corrective_action': 'Corrective Action',
      'preventive_action': 'Preventive Action',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
