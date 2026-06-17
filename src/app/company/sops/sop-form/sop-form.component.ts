import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { ApiService as ErpApiService } from 'src/app/service/api-service/api-service.service';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { Department } from '../../../models';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { GLOBAL_CONSTANT } from 'src/globalConstant';
import { ENDPOINTS } from 'src/app/common/endpoints';
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';

type ProcedureStep = {
  step_number: string;
  step_description: string;
  responsible_role: string;
  expected_output: string;
};

type VersionHistoryEntry = {
  version: string;
  change: string;
  date: string;
  approved_by: string;
};

type SelectOption = { value: string; label: string };
type DepartmentField = { label: string; control: string; placeholder: string; type?: 'date' | 'number' | 'text' | 'user' };
type DepartmentSection = { title: string; fields: DepartmentField[] };

@Component({
  selector: 'app-sop-form',
  templateUrl: './sop-form.component.html',
  styleUrl: './sop-form.component.scss',
})
export class SopFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  selectedFile: File | null = null;
  departments: Department[] = [];
  existingSops: { id: number; document_id: string; title: string; version: number; status: string }[] = [];
  sopSearchTerm = '';
  showSopDropdown = false;
  selectedParentSop: { id: number; document_id: string; title: string; version: number; status: string } | null = null;
  isRevision = false;
  isLockedRecord = false;
  lockMessage = '';
  private isInitializing = false;

  dropdownSettings = {
    singleSelection: true,
    idField: 'value',
    textField: 'label',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  deptDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  roleDropdownSettings = {
    singleSelection: true,
    idField: 'value',
    textField: 'label',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  readonly statusOptions: SelectOption[] = [
    { value: 'Draft', label: 'Draft' },
    { value: 'UnderReview', label: 'Under Review' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Effective', label: 'Effective' },
    { value: 'Obsolete', label: 'Obsolete' },
  ];

  businessUsers: SelectOption[] = [];

  aiOpen = false;
  formSubmitted = false;

  // ── E-Sign ──────────────────────────────────────────────────────────────────
  signData: any = null;
  processId: string | null = null;
  esign_status = 1;
  permittedModulesList: any[] = [];
  moduleIds: number[] = [];
  localData: any;
  // ────────────────────────────────────────────────────────────────────────────

  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.formSubmitted));
  }

  isStepFieldInvalid(index: number, fieldName: string): boolean {
    const step = this.procedureSteps.at(index);
    const field = step.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.formSubmitted));
  }

  isHistoryFieldInvalid(index: number, fieldName: string): boolean {
    const history = this.versionHistory.at(index);
    const field = history.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.formSubmitted));
  }

  findUserByIdOrName(value: any): SelectOption[] {
    if (!value) { return []; }
    
    // If it's already an array of SelectOptions, return it
    if (Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && 'value' in value[0]) {
      return value;
    }

    // If it's a JSON string, parse it
    if (typeof value === 'string' && (value.startsWith('[') || value.startsWith('{'))) {
      try {
        const parsed = JSON.parse(value);
        return this.findUserByIdOrName(parsed);
      } catch (e) {
        // fall through to string handling
      }
    }

    // If it's a single object
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      if ('value' in value) return [value as SelectOption];
      if ('id' in value) {
        const id = String(value.id);
        const found = this.businessUsers.find(u => u.value === id);
        if (found) return [found];
      }
    }

    // If it's a single value (ID or Name) or an array of values
    const values = Array.isArray(value) ? value : [value];
    const results: SelectOption[] = [];

    values.forEach(v => {
      const strVal = typeof v === 'object' && v !== null ? String(v.value || v.id || v.name || v) : String(v);
      const found = this.businessUsers.find(u => u.value === strVal || u.label === strVal);
      if (found) results.push(found);
    });

    return results;
  }

  formatUser(value: any): string {
    if (!value) return '-';
    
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

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private erpApi: ErpApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private aiService: AiAssistantService,
    private departmentLookup: DepartmentLookupService,
    private localStorageService: LocalService
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      document_id: ['', Validators.required],
      title: ['', Validators.required],
      version: [1, [Validators.required, Validators.min(1)]],
      department_id: [[], Validators.required],
      status: [[], Validators.required],
      description: ['', Validators.required],
      effective_from: [''],
      applicable_to: [''],
      review_due_on: [''],
      supersedes: [''],
      page_number: [null],
      prepared_by: [[]],
      reviewed_by: [[]],
      approved_by: [[]],
      department_head: [[]],
      definitions: [''],
      precautions: [''],
      deviations_exceptions: [''],
      records_logs: [''],
      attachments_references: [''],
      remarks: [''],
      additional_notes: [''],
      training_required: [false],
      review_frequency_months: [12, Validators.min(1)],
      print_issue_log_required: [true],
      template_category: ['Controlled Document'],
      document_type: ['SOP'],
      batch_number: [''],
      equipment_id: [''],
      process_parameters: [''],
      yield: [''],
      test_method: [''],
      instrument_used: [''],
      calibration_status: [''],
      result_format: [''],
      deviation_id: [''],
      capa: [''],
      risk_level: [''],
      audit_findings: [''],
      storage_location: [''],
      temperature: [''],
      material_code: [''],
      fefo_fifo: [''],
      machine_id: [''],
      maintenance_schedule: [''],
      calibration_frequency: [''],
      cleaning_agent: [''],
      contact_time: [''],
      cleaning_validation: [''],
      employee_name: [''],
      training_status: [''],
      certification_date: [''],
      procedure_steps: this.fb.array([this.createProcedureStep({ step_number: '1' })]),
      change_history: this.fb.array([this.createVersionHistory({ version: '1' })]),
    });

    this.form.get('department_id')?.valueChanges.subscribe(() => {
      if (this.isInitializing) return;
      this.resetDepartmentSpecificFields();
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();

    this.departmentLookup.getDepartments().subscribe((departments) => {
      this.departments = departments as Department[];
    });

    this.api.getFromRoot<any>('company/businessuser/dropdown').subscribe({
      next: (res) => {
        const users = res?.data ?? res?.items ?? res ?? [];
        this.businessUsers = users.map((u: any) => ({
          value: String(u.id),
          label: u.name || u.user_name || u.employee_name || `User ${u.id}`,
        }));
      },
      error: () => {
        this.businessUsers = [];
      }
    });

    this.api.get<any>('sops', { pageSize: 1000 }).subscribe((res) => {
      const all = res.items ?? res ?? [];
      // Only show Approved or Effective SOPs — exclude current SOP when editing
      this.existingSops = all
        .filter((s: any) => (!this.id || String(s.id) !== String(this.id)) &&
          s.status === 'Approved')
        .map((s: any) => ({
          id: s.id,
          document_id: s.sop_number,
          title: s.title,
          version: s.version_number,
          status: s.status,
        }));
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    // SOP number is auto-generated on create — disable the field
    if (!this.isEdit) {
      this.form.get('document_id')?.disable();
      // Pre-fetch the next SOP number to display in the field
      this.api.get<any>('sops/next-number').subscribe({
        next: (res) => {
          this.form.get('document_id')?.setValue(res?.sop_number ?? '');
        },
        error: () => {}
      });
    }

    if (this.isEdit) {
      this.api.get<any>(`sops/${this.id}`).subscribe((record) => {
        this.isInitializing = true;
        this.form.patchValue({
          document_id:              record.sop_number        ?? record.document_id        ?? '',
          title:                    record.title             ?? '',
          version:                  record.version_number    ?? record.version            ?? 1,
          department_id:            record.department_id     ? [this.departments.find(d => String(d.id) === String(record.department_id))] : [],
          status:                   record.status            ? [this.statusOptions.find(o => o.value === record.status)] : [],
          description:              record.description       ?? record.purpose            ?? '',
          applicable_to:            record.applicable_to     ?? record.scope              ?? '',
          effective_from:           record.effective_date    ? String(record.effective_date).slice(0, 10)
                                  : record.effective_from   ? String(record.effective_from).slice(0, 10) : '',
          review_due_on:            record.review_date       ? String(record.review_date).slice(0, 10)
                                  : record.review_due_on    ? String(record.review_due_on).slice(0, 10) : '',
          page_number:              record.page_number       ?? null,
          supersedes:               record.replaces_sop      ?? record.supersedes         ?? '',
          prepared_by:              this.findUserByIdOrName(record.prepared_by),
          reviewed_by:              this.findUserByIdOrName(record.reviewed_by),
          approved_by:              this.findUserByIdOrName(record.approved_by),
          department_head:          this.findUserByIdOrName(record.department_head),
          definitions:              record.definitions       ?? '',
          precautions:              record.precautions       ?? '',
          deviations_exceptions:    record.deviation_handling ?? record.deviations_exceptions ?? '',
          records_logs:             record.records_logs      ?? '',
          attachments_references:   record.attachments_references ?? '',
          additional_notes:         record.additional_notes  ?? '',
          training_required:        record.training_required ?? false,
          review_frequency_months:  record.review_frequency_months ?? 12,
          print_issue_log_required: record.issue_log_required ?? record.print_issue_log_required ?? false,
          certification_date:       record.certification_date ? String(record.certification_date).slice(0, 10) : '',
          document_type:            'SOP',
          template_category:        'Controlled Document',
        });
        this.isInitializing = false;

        this.resetProcedureSteps(this.parseArray<ProcedureStep>(record.procedure_steps));
        this.resetVersionHistory(
          this.parseArray<VersionHistoryEntry>(record.version_history ?? record.change_history)
        );

        const supersedesVal = record.replaces_sop ?? record.supersedes;
        if (supersedesVal) {
          const match = this.existingSops.find(s => s.document_id === supersedesVal);
          if (match) { this.selectedParentSop = match; this.isRevision = true; }
          else this.sopSearchTerm = supersedesVal;
        }

        if (record.status === 'Approved' || record.status === 'Effective' || record.is_locked) {
          this.isLockedRecord = true;
          this.lockMessage = 'Approved SOPs are locked. Create a new version instead of editing this record directly.';
          this.form.disable({ emitEvent: false });
        }
      });
    }
  }

  get procedureSteps(): FormArray {
    return this.form.get('procedure_steps') as FormArray;
  }

  get versionHistory(): FormArray {
    return this.form.get('change_history') as FormArray;
  }

  get selectedDepartment(): Department | undefined {
    const val = this.form.get('department_id')?.value;
    const departmentId = Array.isArray(val) && val.length ? val[0].id : val;
    return this.departments.find((department) => String(department.id) === String(departmentId));
  }

  get selectedDepartmentLabel(): string {
    return this.selectedDepartment?.name || 'Department';
  }

  get selectedDepartmentKey(): string {
    if (!this.selectedDepartment) return 'General';
    return this.normalizeDepartmentKey(this.selectedDepartment.department_type || this.selectedDepartment.name || '');
  }

  get domainHint(): string {
    const hints: Record<string, string> = {
      Production: 'Batch controls, equipment traceability, and output yield.',
      QC: 'Test methods, instruments, calibration, and result format.',
      QA: 'Deviations, CAPA, risk, and audit linkage.',
      Warehouse: 'Storage, temperature, material coding, and FEFO/FIFO.',
      Engineering: 'Machine identity, maintenance, and calibration cadence.',
      Cleaning: 'Agent, contact time, and validation evidence.',
      Training: 'Employee status, certification, and competency evidence.',
      // General: 'Department-owned fields are shown here for the selected department.',
    };

    return hints[this.selectedDepartmentKey] || hints['General'];
  }

  get departmentSections(): DepartmentSection[] {
    const sections: Record<string, DepartmentSection[]> = {
      Production: [
        {
          title: 'Production Data',
          fields: [
            { label: 'Batch Number', control: 'batch_number', placeholder: 'Batch number' },
            { label: 'Equipment ID', control: 'equipment_id', placeholder: 'Equipment ID' },
            { label: 'Process Parameters', control: 'process_parameters', placeholder: 'Key process parameters' },
            { label: 'Yield', control: 'yield', placeholder: 'Expected or actual yield' },
          ],
        },
      ],
      QC: [
        {
          title: 'QC Data',
          fields: [
            { label: 'Test Method', control: 'test_method', placeholder: 'Analytical method' },
            { label: 'Instrument Used', control: 'instrument_used', placeholder: 'Instrument ID / name' },
            { label: 'Calibration Status', control: 'calibration_status', placeholder: 'Calibrated / Due' },
            { label: 'Result Format', control: 'result_format', placeholder: 'Numeric / pass-fail' },
          ],
        },
      ],
      QA: [
        {
          title: 'QA Data',
          fields: [
            { label: 'Deviation ID', control: 'deviation_id', placeholder: 'Deviation reference' },
            { label: 'CAPA', control: 'capa', placeholder: 'CAPA reference' },
            { label: 'Risk Level', control: 'risk_level', placeholder: 'Low / Medium / High' },
            { label: 'Audit Findings', control: 'audit_findings', placeholder: 'Relevant audit note' },
          ],
        },
      ],
      Warehouse: [
        {
          title: 'Warehouse Data',
          fields: [
            { label: 'Storage Location', control: 'storage_location', placeholder: 'Storage area / bin' },
            { label: 'Temperature', control: 'temperature', placeholder: 'Temperature range' },
            { label: 'Material Code', control: 'material_code', placeholder: 'Material code' },
            { label: 'FEFO / FIFO', control: 'fefo_fifo', placeholder: 'FEFO or FIFO' },
          ],
        },
      ],
      Engineering: [
        {
          title: 'Engineering Data',
          fields: [
            { label: 'Machine ID', control: 'machine_id', placeholder: 'Machine ID' },
            { label: 'Maintenance Schedule', control: 'maintenance_schedule', placeholder: 'Daily / Monthly / Yearly' },
            { label: 'Calibration Frequency', control: 'calibration_frequency', placeholder: 'Calibration frequency' },
            { label: 'Remarks', control: 'additional_notes', placeholder: 'Additional engineering note' },
          ],
        },
      ],
      Cleaning: [
        {
          title: 'Cleaning Data',
          fields: [
            { label: 'Cleaning Agent', control: 'cleaning_agent', placeholder: 'Cleaning agent' },
            { label: 'Contact Time', control: 'contact_time', placeholder: 'Contact time' },
            { label: 'Cleaning Validation', control: 'cleaning_validation', placeholder: 'Validation reference' },
            { label: 'Remarks', control: 'additional_notes', placeholder: 'Cleaning note' },
          ],
        },
      ],
      Training: [
        {
          title: 'Training Data',
          fields: [
            { label: 'Employee Name', control: 'employee_name', placeholder: 'Employee name' },
            { label: 'Training Status', control: 'training_status', placeholder: 'Completed / Pending' },
            { label: 'Certification Date', control: 'certification_date', placeholder: '', type: 'date' },
            { label: 'Remarks', control: 'additional_notes', placeholder: 'Training note' },
          ],
        },
      ],
      General: [
        {
          title: 'General Department Data',
          fields: [
            { label: 'Remarks', control: 'additional_notes', placeholder: 'Department-specific note' },
            { label: 'Department Head', control: 'department_head', placeholder: 'Select Department Head', type: 'user' },
            { label: 'Responsible Person', control: 'prepared_by', placeholder: 'Select Responsible Person', type: 'user' },
            { label: 'Review Owner', control: 'reviewed_by', placeholder: 'Select Review Owner', type: 'user' },
          ],
        },
      ],
    };

    return sections[this.selectedDepartmentKey] || sections['General'];
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] || null;
  }

  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.selectedFile = event.dataTransfer?.files?.[0] || null;
  }

  clearFile() {
    this.selectedFile = null;
  }

  addProcedureStep() {
    this.procedureSteps.push(this.createProcedureStep({ step_number: String(this.procedureSteps.length + 1) }));
  }

  removeProcedureStep(index: number) {
    if (this.procedureSteps.length === 1) {
      this.procedureSteps.at(0).reset({ step_number: '1', step_description: '', responsible_role: '', expected_output: '' });
      return;
    }

    this.procedureSteps.removeAt(index);
    this.procedureSteps.controls.forEach((control, position) => control.get('step_number')?.setValue(String(position + 1)));
  }

  addVersionHistory() {
    this.versionHistory.push(this.createVersionHistory({ version: String(this.versionHistory.length + 1) }));
  }

  removeVersionHistory(index: number) {
    if (this.versionHistory.length === 1) {
      this.versionHistory.at(0).reset({ version: '1', change: '', date: '', approved_by: '' });
      return;
    }

    this.versionHistory.removeAt(index);
  }

  setRevisionMode(value: boolean) {
    this.isRevision = value;
    if (!value) {
      this.clearParentSop();
      this.form.get('version')?.setValue(1);
    }
  }

  get filteredSops() {
    const term = this.sopSearchTerm.toLowerCase();
    return this.existingSops.filter(s =>
      s.document_id.toLowerCase().includes(term) || s.title.toLowerCase().includes(term)
    ).slice(0, 10);
  }

  selectParentSop(sop: typeof this.existingSops[0]) {
    this.selectedParentSop = sop;
    this.form.get('supersedes')?.setValue(sop.document_id);
    this.showSopDropdown = false;
    this.sopSearchTerm = '';
  }

  clearParentSop() {
    this.selectedParentSop = null;
    this.form.get('supersedes')?.setValue('');
    this.sopSearchTerm = '';
  }

  submit() {
    this.formSubmitted = true;
    if (this.isLockedRecord) {
      this.snack.open('This SOP is locked. Create a new version for any change.', '', { duration: 3000 });
      return;
    }

    if (this.form.invalid) {
      return;
    }

    this.loading = true;
    const fd = new FormData();
    const raw = this.form.getRawValue();

    // ng-multiselect-dropdown singleSelection returns an array; unwrap to scalar
    const pluck = (v: any) => Array.isArray(v) ? (v[0]?.value ?? v[0]?.id ?? v[0]) : (v?.value ?? v?.id ?? v);

    // Map form controls → backend field names
    const payload: Record<string, any> = {
      sop_number:              raw.document_id,
      title:                   raw.title,
      version_number:          raw.version,
      department_id:           pluck(raw.department_id),
      status:                  pluck(raw.status),
      description:             raw.description,
      applicable_to:           raw.applicable_to,
      effective_date:          raw.effective_from,
      review_date:             raw.review_due_on,
      page_number:             raw.page_number,
      replaces_sop:            raw.supersedes,
      prepared_by:             raw.prepared_by,
      reviewed_by:             raw.reviewed_by,
      approved_by:             raw.approved_by,
      department_head:         raw.department_head,
      definitions:             raw.definitions,
      precautions:             raw.precautions,
      deviation_handling:      raw.deviations_exceptions,
      records_logs:            raw.records_logs,
      attachments_references:  raw.attachments_references,
      additional_notes:        raw.additional_notes,
      training_required:       raw.training_required,
      review_frequency_months: raw.review_frequency_months,
      issue_log_required:      raw.print_issue_log_required,
      procedure_steps:         raw.procedure_steps,
      version_history:         raw.change_history,
      document_type:           'SOP',
      template_category:       'Controlled Document',
    };

    const requiredKeys = new Set(['title', 'sop_number', 'status', 'version_number', 'document_type', 'template_category']);
    Object.entries(payload).forEach(([key, value]) => {
      if (!requiredKeys.has(key) && (value === null || value === undefined || value === '')) return;
      fd.append(key, Array.isArray(value) || typeof value === 'object' ? JSON.stringify(value) : String(value ?? ''));
    });

    if (this.selectedFile) {
      fd.append('file', this.selectedFile);
    }

    const request = this.isEdit
      ? this.api.putFormData(`sops/${this.id}`, fd)
      : this.api.postFormData('sops/add', fd);

    request.subscribe({
      next: (res: any) => {
        this.loading = false;
        this.snack.open('Saved', '', { duration: 2000 });

        const processId = res?.process_id ?? null;
        const roleId = this.localData?.role_id;

        // Admins (role 1/2) skip e-sign and go straight to list
        // Everyone else gets the popup if process_id is returned
        if (processId && ![1, 2].includes(roleId)) {
          this.processId = processId;
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.SOPS,
            process_id: processId,
          };
        } else {
          this.router.navigate(['/qms/sops']);
        }
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      },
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
      (error) => console.error('Error fetching permitted modules:', error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds?.length) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

  onESignModalClosed(_event: any) {
    this.signData = null;
    this.router.navigate(['/qms/sops']);
  }
  // ─────────────────────────────────────────────────────────────────────────────

  statusLabel(status?: string) {
    const labels: Record<string, string> = {
      Draft: 'Draft',
      UnderReview: 'Under Review',
      Approved: 'Approved',
      Effective: 'Effective',
      Obsolete: 'Obsolete',
    };

    return labels[status || ''] || status || 'Draft';
  }

  resetDepartmentSpecificFields() {
    [
      'batch_number',
      'equipment_id',
      'process_parameters',
      'yield',
      'test_method',
      'instrument_used',
      'calibration_status',
      'result_format',
      'deviation_id',
      'capa',
      'risk_level',
      'audit_findings',
      'storage_location',
      'temperature',
      'material_code',
      'fefo_fifo',
      'machine_id',
      'maintenance_schedule',
      'calibration_frequency',
      'cleaning_agent',
      'contact_time',
      'cleaning_validation',
      'employee_name',
      'training_status',
      'certification_date',
      'review_frequency_months',
      'additional_notes',
    ].forEach((field) => this.form.get(field)?.reset(''));
  }

  private createProcedureStep(step: Partial<ProcedureStep> = {}) {
    return this.fb.group({
      step_number: [step.step_number || '', Validators.required],
      step_description: [step.step_description || '', Validators.required],
      responsible_role: [step.responsible_role || '', Validators.required],
      expected_output: [step.expected_output || '', Validators.required],
    });
  }

  private createVersionHistory(entry: Partial<VersionHistoryEntry> = {}) {
    return this.fb.group({
      version: [entry.version || '', Validators.required],
      change: [entry.change || '', Validators.required],
      date: [entry.date || '', Validators.required],
      approved_by: [this.findUserByIdOrName(entry.approved_by), Validators.required],
    });
  }

  private resetProcedureSteps(steps: ProcedureStep[]) {
    const items = steps.length ? steps : [{ step_number: '1', step_description: '', responsible_role: '', expected_output: '' }];
    this.procedureSteps.clear();
    items.forEach((step) => this.procedureSteps.push(this.createProcedureStep(step)));
  }

  private resetVersionHistory(entries: VersionHistoryEntry[]) {
    const items = entries.length ? entries : [{ version: '1', change: '', date: '', approved_by: [] as any }];
    this.versionHistory.clear();
    items.forEach((entry) => this.versionHistory.push(this.createVersionHistory(entry)));
  }

  private parseArray<T>(value: unknown): T[] {
    if (Array.isArray(value)) return value as T[];
    if (typeof value === 'string' && value.trim()) {
      try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? (parsed as T[]) : [];
      } catch {
        return [];
      }
    }
    return [];
  }

  private normalizeDepartmentKey(value: string): string {
    const text = value.toLowerCase();
    if (text.includes('quality assurance') || text === 'qa') return 'QA';
    if (text.includes('quality control') || text === 'qc') return 'QC';
    if (text.includes('warehouse')) return 'Warehouse';
    if (text.includes('engineering') || text.includes('maintenance')) return 'Engineering';
    if (text.includes('clean')) return 'Cleaning';
    if (text.includes('train')) return 'Training';
    if (text.includes('production') || text.includes('manufacturing')) return 'Production';
    return 'General';
  }
}
