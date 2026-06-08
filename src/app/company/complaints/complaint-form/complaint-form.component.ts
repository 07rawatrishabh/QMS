import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { generateDynamicId } from '../../../service/utils';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';

@Component({
  selector: 'app-complaint-form',
  templateUrl: './complaint-form.component.html',
})
export class ComplaintFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;

  // E-sign
  signData: any = null;
  processId: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  esign_status: any = 1;
  localData: any;

  severityList = [
    { id: 'Critical', itemName: 'Critical' },
    { id: 'Major',    itemName: 'Major' },
    { id: 'Minor',    itemName: 'Minor' },
    { id: 'Cosmetic', itemName: 'Cosmetic' }
  ];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private legacyApi: LegacyApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private toastr: ToastrService,
    private localStorageService: LocalService,
    private aiService: AiAssistantService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      complaint_id:     [{ value: '', disabled: false }],
      title:            ['', Validators.required],
      description:      ['', Validators.required],
      customer_name:    ['', Validators.required],
      customer_contact: ['', Validators.required],
      severity:         ['', Validators.required],
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    if (this.isEdit) {
      this.api.get<any>(`complaints/${this.id}`).subscribe((item) => {
        const payload = { ...item };
        if (item.severity) {
          payload.severity = [{ id: item.severity, itemName: item.severity }];
        }
        this.form.patchValue(payload);
      });
    } else {
      this.form.patchValue({ complaint_id: generateDynamicId('COM') });
    }
  }

  formSubmitted = false;

  submit() {
    this.formSubmitted = true;
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;

    // Read fresh from storage — constructor value may be stale
    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.COMPLAINTS)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const payload = { ...this.form.value };
    payload.esign_status = this.esign_status;

    // Extract ID from multiselect array
    if (Array.isArray(payload.severity) && payload.severity.length > 0) {
      payload.severity = payload.severity[0].id;
    } else if (Array.isArray(payload.severity) && payload.severity.length === 0) {
      payload.severity = null;
    }

    const req = this.isEdit
      ? this.api.put(`complaints/${this.id}`, payload)
      : this.api.post('complaints', payload);

    req.subscribe({
      next: (res: any) => {
        this.loading = false;
        const body = res?.body ?? res;
        this.toastr.success(this.isEdit ? 'Complaint updated successfully.' : 'Complaint created successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.COMPLAINTS) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          this.router.navigate(['/qms/complaints']);
        }
      },
      error: (e: any) => {
        this.toastr.error(e.error?.message || 'Error saving complaint.');
        this.loading = false;
      }
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.COMPLAINTS,  // 604
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/complaints']);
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

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.formSubmitted));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      'title': 'Title',
      'description': 'Description',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
