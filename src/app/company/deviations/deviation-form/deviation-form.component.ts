import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { HttpClient } from '@angular/common/http';

import { ApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from 'src/app/service/storage/local.service';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { environment } from 'src/environments/environment';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { generateDynamicId } from '../../../service/utils';

@Component({
  selector: 'app-deviation-form',
  templateUrl: './deviation-form.component.html',
  styleUrls: ['./deviation-form.component.css']
})
export class DeviationFormComponent implements OnInit {

  registerForm!: FormGroup;
  submitted = false;
  loader = false;

  deviationIdToEdit: string | null = null;
  isEditMode = false;

  // BMR linkage (set when navigated from Yield Reconciliation)
  linkedBmrId: string | null = null;

  // Dropdown lists
  productList: any[] = [];
  batchList: any[] = [];
  departmentList: any[] = [];

  permittedModulesList: any;
  moduleIds: any;
  localData: any;
  esign_status: any = 1;

  // E-sign
  signData: any = null;
  processId: any = null;
  currentRecordId: any = null;

  aiOpen = false;

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  deviationTypeList = [
    { id: 'Process Deviation',       itemName: 'Process Deviation' },
    { id: 'Equipment Deviation',      itemName: 'Equipment Deviation' },
    { id: 'Material Deviation',       itemName: 'Material Deviation' },
    { id: 'Environmental Deviation',  itemName: 'Environmental Deviation' },
    { id: 'Documentation Deviation',  itemName: 'Documentation Deviation' },
    { id: 'Testing/Lab',              itemName: 'Testing/Lab' },
    { id: 'Other',                    itemName: 'Other' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private apiService: ApiService,
    private toastr: ToastrService,
    private http: HttpClient,
    private localStorageService: LocalService,
    private aiService: AiAssistantService,
    private departmentLookup: DepartmentLookupService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
  }

  ngOnInit(): void {
    this.buildForm();

    this.deviationIdToEdit = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.deviationIdToEdit;

    this.getEsignAccessModules();
    this.loadProducts();
    this.loadDepartments();

    if (this.isEditMode) {
      this.fetchDeviationDetails(this.deviationIdToEdit!);
    } else {
      // Show a client-side preview ID; real ID is generated server-side on save
      this.registerForm.patchValue({ deviation_id: generateDynamicId('DIV') });
      this.prefillFromBmr();
    }
  }

  private prefillFromBmr(): void {
    const qp = this.route.snapshot.queryParamMap;
    const bmrId = qp.get('bmr_id');
    if (!bmrId) return;

    this.linkedBmrId = bmrId;

    const batchNo = qp.get('batch_no') || '';
    const bmrNo = qp.get('bmr_no') || '';
    const productId = qp.get('product_id') || '';
    const productName = qp.get('product_name') || '';

    const titleParts = ['Yield Deviation'];
    if (bmrNo) titleParts.push(`– BMR ${bmrNo}`);
    if (batchNo) titleParts.push(`Batch ${batchNo}`);

    this.registerForm.patchValue({
      title: titleParts.join(' '),
      deviation_type: [{ id: 'Process Deviation', itemName: 'Process Deviation' }],
      identification: `Deviation raised from Yield Reconciliation phase of BMR ${bmrNo || bmrId}${batchNo ? `, Batch ${batchNo}` : ''}.`,
    });

    if (productId && productName) {
      this.registerForm.patchValue({
        product_id: [{ id: productId, itemName: productName }],
      });
    }

    if (batchNo) {
      this.registerForm.patchValue({ batch_no: batchNo });
    }
  }

  // ── Form Setup ──────────────────────────────────────────────────────────────

  private buildForm(): void {
    this.registerForm = this.fb.group({
      deviation_id: [{ value: '', disabled: true }],
      title: ['', [Validators.required, Validators.maxLength(255)]],
      deviation_type: [[], [Validators.required]],
      severity: ['Major', [Validators.required]],
      department: [[], [Validators.required]],
      product_id: [[], [Validators.required]],
      batch_no: ['', [Validators.required]],
      identification: ['', [Validators.required]],
      immediate_action: ['', [Validators.required]],
    });

    // No longer re-loading batches via API as batch_no is now a text field
  }

  get f() {
    return this.registerForm.controls;
  }

  // ── Data Loaders ────────────────────────────────────────────────────────────

  loadProducts(): void {
    this.apiService.get('company/product/esign', true).subscribe(
      (response: any) => {
        const raw = response?.body?.data ?? response?.body ?? [];
        const list = Array.isArray(raw) ? raw : raw?.items ?? [];
        this.productList = list.map((p: any) => ({
          id: p.id ?? p.product_id,
          itemName: p.name || p.product_name || `Product ${p.id}`,
        }));
      },
      (err) => console.error('Error loading products:', err)
    );
  }


  loadDepartments(): void {
    this.departmentLookup.getDropdownOptions('name').subscribe(
      (departments: any[]) => {
        this.departmentList = departments;
      },
      (err: any) => console.error('Error loading departments:', err)
    );
  }

  // ── Prefill for Edit ────────────────────────────────────────────────────────

  fetchDeviationDetails(id: string): void {
    this.loader = true;
    this.apiService.get(`api/v1/deviations/${id}`, true).subscribe({
      next: (res: any) => {
        this.loader = false;
        const data = res?.body?.data ?? res?.body ?? res;
        if (data) this.prefillForm(data);
      },
      error: () => {
        this.loader = false;
        this.toastr.error('Failed to fetch deviation details.', 'Error');
      }
    });
  }

  prefillForm(deviation: any): void {
    this.registerForm.patchValue({
      deviation_id: deviation.deviation_id || '',
      title: deviation.title || '',
      severity: deviation.severity || 'Major',
      identification: deviation.identification || '',
      immediate_action: deviation.immediate_action || '',
      deviation_type: deviation.deviation_type
        ? [{ id: deviation.deviation_type, itemName: deviation.deviation_type }]
        : [],
      department: deviation.department
        ? [{ id: deviation.department, itemName: deviation.department }]
        : [],
      product_id: deviation.product_id
        ? [{ id: deviation.product_id, itemName: deviation.product_name || deviation.product_id }]
        : [],
      batch_no: deviation.batch_no || '',
    });
  }

  // ── Submit ──────────────────────────────────────────────────────────────────

  onSubmit(): void {
    this.submitted = true;
    if (this.registerForm.invalid) return;

    this.loader = true;

    // Read fresh from storage — constructor value may be stale
    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.DEVIATIONS)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const fv = this.registerForm.getRawValue();
    const getItem = (val: any) => Array.isArray(val) && val.length ? val[0] : val;

    const payload: any = {
      title: fv.title,
      severity: fv.severity,
      identification: fv.identification,
      immediate_action: fv.immediate_action,
      deviation_type: getItem(fv.deviation_type)?.id || null,
      department: getItem(fv.department)?.id || null,
      product_id: getItem(fv.product_id)?.id || null,
      batch_no: fv.batch_no || null,
      esign_status: this.esign_status,
      ...(this.linkedBmrId ? { bmr_instance_id: this.linkedBmrId } : {}),
    };

    if (this.isEditMode && this.deviationIdToEdit) {
      // ── Update ──────────────────────────────────────────────────────────────
      this.apiService.put(`api/v1/deviations/${this.deviationIdToEdit}`, payload, true).subscribe({
        next: (res: any) => {
          this.loader = false;
          const body = res?.body ?? res;
          if (body?.success == 1) {
            this.toastr.success(body.message || 'Deviation updated successfully.');
            if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.DEVIATIONS)) {
              this.processId = body.process_id;
              this.currentRecordId = this.deviationIdToEdit;
              if (![0, 1, 2].includes(roleId)) {
                this.getPendingSignatureDetails(this.processId);
              } else {
                this.router.navigate(['/qms/deviations']);
              }
            } else {
              this.router.navigate(['/qms/deviations']);
            }
          } else {
            this.toastr.error(body?.message || 'Failed to update deviation.', 'Error');
          }
        },
        error: () => {
          this.loader = false;
          this.toastr.error('Internal Server Error', 'Error');
        }
      });
    } else {
      // ── Create ──────────────────────────────────────────────────────────────
      this.apiService.post('api/v1/deviations', payload, true).subscribe({
        next: (res: any) => {
          this.loader = false;
          const body = res?.body ?? res;
          if (body?.success == 1) {
            this.toastr.success(body.message || 'Deviation created successfully.');
            if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.DEVIATIONS)) {
              this.processId = body.process_id;
              this.currentRecordId = body.id || body.data?.id;
              if (![0, 1, 2].includes(roleId)) {
                this.getPendingSignatureDetails(this.processId);
              } else {
                this.router.navigate(['/qms/deviations']);
              }
            } else {
              this.router.navigate(['/qms/deviations']);
            }
          } else {
            this.toastr.error(body?.message || 'Failed to create deviation.', 'Error');
          }
        },
        error: () => {
          this.loader = false;
          this.toastr.error('Internal Server Error', 'Error');
        }
      });
    }
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    if (this.processId) {
      process_id = this.processId;
    }

    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.DEVIATIONS,  // 600
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/deviations']);
  }

  // ── AI Assist ───────────────────────────────────────────────────────────────

  applyAi(s: AiSuggestion): void {
    const ctrl = this.registerForm.get(s.field);
    if (ctrl) ctrl.patchValue(s.value);
  }

  // ── Reset ───────────────────────────────────────────────────────────────────

  onReset(): void {
    this.submitted = false;
    if (this.isEditMode) {
      this.fetchDeviationDetails(this.deviationIdToEdit!);
    } else {
      this.registerForm.reset({ severity: 'Major' });
    }
  }

  // ── E-Sign Module Check ─────────────────────────────────────────────────────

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

  isFieldInvalid(field: string): boolean {
    const ctrl = this.registerForm.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.touched || this.submitted));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      title: 'Title',
      identification: 'Identification / Description',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
