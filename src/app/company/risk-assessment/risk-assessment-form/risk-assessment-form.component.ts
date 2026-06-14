import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';

type Option = { id: any; itemName: string };

@Component({
  selector: 'app-risk-assessment-form',
  templateUrl: './risk-assessment-form.component.html',
  styleUrl: './risk-assessment-form.component.css',
})
export class RiskAssessmentFormComponent implements OnInit {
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

  riskTypeList: Option[] = [
    { id: 'Product', itemName: 'Product' },
    { id: 'Process', itemName: 'Process' },
    { id: 'Equipment', itemName: 'Equipment' },
    { id: 'Supplier', itemName: 'Supplier' },
    { id: 'Facility', itemName: 'Facility' },
  ];

  triggeredByList: Option[] = [
    { id: 'Standalone', itemName: 'Standalone' },
    { id: 'Deviation', itemName: 'Deviation' },
    { id: 'Incident', itemName: 'Incident' },
    { id: 'Change Control', itemName: 'Change Control' },
    { id: 'Periodic Review', itemName: 'Periodic Review' },
  ];

  likelihoodList: Option[] = [
    { id: 1, itemName: '1 - Rare' },
    { id: 2, itemName: '2 - Unlikely' },
    { id: 3, itemName: '3 - Possible' },
    { id: 4, itemName: '4 - Likely' },
    { id: 5, itemName: '5 - Almost Certain' },
  ];

  severityList: Option[] = [
    { id: 1, itemName: '1 - Negligible' },
    { id: 2, itemName: '2 - Minor' },
    { id: 3, itemName: '3 - Moderate' },
    { id: 4, itemName: '4 - Major' },
    { id: 5, itemName: '5 - Patient Harm' },
  ];

  userList: Option[] = [];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  riskScore = 0;
  riskLevel = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private legacyApi: LegacyApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private toastr: ToastrService,
    private localStorageService: LocalService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      risk_assessment_id:  [{ value: '', disabled: true }],
      title:               ['', Validators.required],
      risk_type:           [null, Validators.required],
      triggered_by:        [null, Validators.required],
      assessed_by:         [null, Validators.required],
      assessment_date:     ['', Validators.required],
      risk_description:    ['', Validators.required],
      potential_cause:     ['', Validators.required],
      potential_effect:    ['', Validators.required],
      likelihood:          [null, Validators.required],
      severity:            [null, Validators.required],
      current_controls:    ['', Validators.required],
      recommended_actions: ['', Validators.required],
      risk_level:          [''],
    });

    this.form.get('likelihood')?.valueChanges.subscribe(() => this.calculateRiskScore());
    this.form.get('severity')?.valueChanges.subscribe(() => this.calculateRiskScore());
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.loadUsers();

    if (this.isEdit) {
      this.loadRecord();
    } else {
      this.api.get<any>('risk-assessments/next-number').subscribe({
        next: (res) => this.form.patchValue({ risk_assessment_id: res?.risk_assessment_id || '' }),
        error: () => this.form.patchValue({ risk_assessment_id: '' }),
      });
    }
  }

  calculateRiskScore() {
    const likelihood = this.selectedId(this.form.get('likelihood')?.value);
    const severity = this.selectedId(this.form.get('severity')?.value);

    if (likelihood && severity) {
      this.riskScore = Number(likelihood) * Number(severity);
      if (this.riskScore <= 4) this.riskLevel = 'Low';
      else if (this.riskScore <= 12) this.riskLevel = 'Medium';
      else this.riskLevel = 'High';
      this.form.patchValue({ risk_level: this.riskLevel }, { emitEvent: false });
    }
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
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.RISK_ASSESSMENT)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      risk_type:    this.selectedId(raw.risk_type),
      triggered_by: this.selectedId(raw.triggered_by),
      assessed_by:  this.selectedName(raw.assessed_by),
      likelihood:   this.selectedId(raw.likelihood),
      severity:     this.selectedId(raw.severity),
      risk_level:   this.riskLevel,
      status:       'Draft',
      esign_status: this.esign_status,
    };

    const request = this.isEdit
      ? this.api.put(`risk-assessments/${this.id}`, payload)
      : this.api.post('risk-assessments', payload);

    request.subscribe({
      next: (res: any) => {
        this.loading = false;
        const body = res?.body ?? res;
        this.toastr.success(this.isEdit ? 'Risk assessment updated successfully.' : 'Risk assessment created successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.RISK_ASSESSMENT) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          this.router.navigate(['/qms/risk-assessments']);
        }
      },
      error: (error: any) => {
        this.toastr.error(error.error?.message || 'Error saving risk assessment.');
        this.loading = false;
      },
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.RISK_ASSESSMENT,  // 608
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/risk-assessments']);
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

  private loadRecord() {
    this.api.get<any>(`risk-assessments/${this.id}`).subscribe({
      next: (data) => {
        this.form.patchValue({
          risk_assessment_id:  data.risk_assessment_id || '',
          title:               data.title || '',
          risk_type:           this.toSelected(data.risk_type, this.riskTypeList),
          triggered_by:        this.toSelected(data.triggered_by, this.triggeredByList),
          assessed_by:         this.toSelected(data.assessed_by, this.userList),
          assessment_date:     data.assessment_date ? String(data.assessment_date).slice(0, 10) : '',
          risk_description:    data.risk_description || '',
          potential_cause:     data.potential_cause || '',
          potential_effect:    data.potential_effect || '',
          likelihood:          this.toSelected(Number(data.likelihood), this.likelihoodList),
          severity:            this.toSelected(Number(data.severity), this.severityList),
          current_controls:    data.current_controls || '',
          recommended_actions: data.recommended_actions || '',
          risk_level:          data.risk_level || '',
        });
        this.riskScore = Number(data.risk_score || 0);
        this.riskLevel = data.risk_level || '';
        this.calculateRiskScore();
      },
      error: (error: any) => this.toastr.error(error.error?.message || 'Unable to load risk assessment.'),
    });
  }

  private loadUsers() {
    this.api.getFromRoot<any>('company/businessuser/dropdown').subscribe({
      next: (res) => {
        const users = res?.data ?? res?.items ?? res ?? [];
        this.userList = users.map((u: any) => ({
          id: String(u.id),
          itemName: u.name || u.user_name || u.employee_name || `User ${u.id}`,
        }));
      },
      error: () => { this.userList = []; },
    });
  }

  private selectedId(value: any): any {
    return Array.isArray(value) ? (value[0]?.id ?? null) : (value?.id ?? value ?? null);
  }

  private selectedName(value: any): any {
    return Array.isArray(value) ? (value[0]?.itemName ?? value[0]?.id ?? null) : (value?.itemName ?? value?.id ?? value ?? null);
  }

  private toSelected(value: any, list: Option[]) {
    if (value === null || value === undefined || value === '') return [];
    const found = list.find((item) => String(item.id) === String(value) || item.itemName === value);
    return found ? [found] : [{ id: value, itemName: String(value) }];
  }
}
