import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '../../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from '../../../../service/storage/local.service';
import { ENDPOINTS } from '../../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../../globalConstant';
import { environment } from '../../../../../environments/environment';
import { generateDynamicId } from '../../../../service/utils';
import { DepartmentLookupService } from '../../../../service/department-lookup.service';

@Component({
  selector: 'app-incident-form',
  templateUrl: './incident-form.component.html',
  styleUrl: './incident-form.component.css',
})
export class IncidentFormComponent implements OnInit {
  form: FormGroup;
  loading = false;
  id: string | null = null;
  isEdit = false;
  formSubmitted = false;

  // E-sign
  signData: any = null;
  processId: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  esign_status: any = 1;
  localData: any;

  departmentList: any[] = [];
  productList: any[] = [];
  batchList: any[] = [];

  incidentTypeList = [
    { id: 'Equipment Failure', itemName: 'Equipment Failure' },
    { id: 'Near-miss',         itemName: 'Near-miss' },
    { id: 'Lab Accident',      itemName: 'Lab Accident' },
    { id: 'Process Failure',   itemName: 'Process Failure' },
    { id: 'Data Integrity',    itemName: 'Data Integrity' },
  ];

  userList: any[] = [];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private legacyApi: LegacyApiService,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    private localStorageService: LocalService,
    private departmentLookup: DepartmentLookupService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      incident_id:       [{ value: '', disabled: true }],
      incident_title:    ['', Validators.required],
      incident_datetime: ['', Validators.required],
      reported_by:       [null, Validators.required],
      department:        [null, Validators.required],
      incident_type:     [null, Validators.required],
      severity:          ['Minor', Validators.required],
      product_id:        [null],
      batch_no:          [null],
      what_happened:     ['', Validators.required],
      immediate_action:  ['', Validators.required],
      root_cause:        ['', Validators.required],
    });

    // When product changes, reload batches and clear batch selection
    this.form.get('product_id')!.valueChanges.subscribe(val => {
      const productId = Array.isArray(val) && val.length ? val[0].id : null;
      this.batchList = [];
      this.form.get('batch_no')!.setValue(null);
      if (productId) this.loadBatches(productId);
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.loadDepartments();
    this.loadUsers();
    this.loadProducts();

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    if (this.isEdit) {
      this.api.get<any>(`incidents/${this.id}`).subscribe((item) => {
        const payload: any = { ...item };
        if (item.department)     payload.department     = [{ id: item.department,     itemName: item.department }];
        if (item.incident_type)  payload.incident_type  = [{ id: item.incident_type,  itemName: item.incident_type }];
        if (item.reported_by)    payload.reported_by    = [{ id: item.reported_by,    itemName: item.reported_by }];
        if (item.product_id)     payload.product_id     = [{ id: item.product_id,     itemName: item.product_id }];
        if (item.batch_no)       payload.batch_no       = [{ id: item.batch_no,       itemName: item.batch_no }];
        if (item.incident_datetime) {
          payload.incident_datetime = item.incident_datetime
            ? new Date(item.incident_datetime).toISOString().slice(0, 16)
            : '';
        }
        // Load batches for the saved product
        if (item.product_id) this.loadBatches(item.product_id);
        this.form.patchValue(payload);
      });
    } else {
      this.form.patchValue({ incident_id: generateDynamicId('INC') });
    }
  }

  private loadDepartments() {
    this.departmentLookup.getDropdownOptions('name').subscribe((departments) => {
      this.departmentList = departments;
    });
  }

  private loadUsers() {
    this.api.getFromRoot<any>('company/businessuser/esign').subscribe((res) => {
      const users = res?.data ?? res?.items ?? (Array.isArray(res) ? res : []);
      this.userList = users.map((u: any) => {
        const name = u.name || u.user_name || u.employee_name || `User ${u.id}`;
        return { id: name, itemName: name };
      });
    });
  }

  private loadProducts(): void {
    this.legacyApi.get('company/product/esign', true).subscribe(
      (response: any) => {
        const raw = response?.body?.data ?? response?.body ?? [];
        const list = Array.isArray(raw) ? raw : raw?.items ?? [];
        this.productList = list.map((p: any) => ({
          id: p.id ?? p.product_id,
          itemName: p.name || p.product_name || `Product ${p.id}`,
        }));
      },
      (err: any) => console.error('Error loading products:', err)
    );
  }

  private loadBatches(productId: string): void {
    const token = localStorage.getItem('access_token') || '';
    this.http.get<any>(
      `${environment.apiURL}company/product-batch/byProductId/${productId}`,
      { headers: { 'x-access-token': token } }
    ).subscribe(
      (res: any) => {
        const list = Array.isArray(res) ? res : res?.data ?? [];
        this.batchList = list.map((b: any) => ({
          id: b.batch_no ?? b.batchNo ?? b.id,
          itemName: b.batch_no ?? b.batchNo ?? b.id,
        }));
      },
      (err: any) => console.error('Error loading batches:', err)
    );
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.formSubmitted));
  }

  submit() {
    this.formSubmitted = true;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => this.form.get(key)?.markAsTouched());
      this.toastr.error('Please fill all required fields');
      return;
    }
    this.loading = true;

    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.INCIDENT_MANAGEMENT)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const raw = this.form.getRawValue();
    const payload: any = { ...raw, esign_status: this.esign_status };

    // Flatten single-select dropdowns
    ['reported_by', 'department', 'incident_type', 'product_id', 'batch_no'].forEach(field => {
      if (Array.isArray(payload[field]) && payload[field].length > 0) {
        payload[field] = payload[field][0].id;
      } else if (Array.isArray(payload[field]) && payload[field].length === 0) {
        payload[field] = null;
      }
    });

    const req = this.isEdit
      ? this.api.put(`incidents/${this.id}`, payload)
      : this.api.post('incidents', payload);

    req.subscribe({
      next: (res: any) => {
        this.loading = false;
        const body = res?.body ?? res;
        this.toastr.success(this.isEdit ? 'Incident updated successfully.' : 'Incident created successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.INCIDENT_MANAGEMENT) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          this.router.navigate(['/qms/incidents']);
        }
      },
      error: (e: any) => {
        this.toastr.error(e.error?.message || 'Error saving incident.');
        this.loading = false;
      },
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.INCIDENT_MANAGEMENT,  // 607
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/incidents']);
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
