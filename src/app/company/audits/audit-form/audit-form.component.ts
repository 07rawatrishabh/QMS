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
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';

interface SelectOption { value: string; label: string; }

@Component({
  selector: 'app-audit-form',
  templateUrl: './audit-form.component.html',
  styleUrl: './audit-form.component.scss',
})
export class AuditFormComponent implements OnInit {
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

  types      = ['Internal', 'External', 'Supplier', 'Regulatory'];
  standards  = ['ISO 9001:2015', 'ISO 14001:2015', 'ISO 45001:2018', 'GMP', 'FDA 21 CFR', 'ICH Q10', 'Other'];
  departments: { id: string; name: string }[] = [];
  departmentList: { id: string; name: string }[] = [];
  standardsList: SelectOption[] = [];
  typeOptions: SelectOption[] = [];
  userOptions: SelectOption[] = [];

  typeDropdownSettings = {
    singleSelection: true, idField: 'value', textField: 'label',
    itemsShowLimit: 1, allowSearchFilter: false, closeDropDownOnSelection: true,
  };
  deptDropdownSettings = {
    singleSelection: true, idField: 'id', textField: 'name',
    itemsShowLimit: 1, allowSearchFilter: true, closeDropDownOnSelection: true,
  };
  standardDropdownSettings = {
    singleSelection: true, idField: 'value', textField: 'label',
    itemsShowLimit: 1, allowSearchFilter: true, closeDropDownOnSelection: true,
  };
  leadAuditorDropdownSettings = {
    singleSelection: true, idField: 'value', textField: 'label',
    itemsShowLimit: 1, allowSearchFilter: true, closeDropDownOnSelection: true,
  };
  auditTeamDropdownSettings = {
    singleSelection: false, idField: 'value', textField: 'label',
    itemsShowLimit: 3, allowSearchFilter: true,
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
    private departmentLookup: DepartmentLookupService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      title:              ['', Validators.required],
      type:               [[], Validators.required],
      department:         [[]],
      standard_reference: [[]],
      audit_team:         [[]],
      planned_date:       ['', Validators.required],
      lead_auditor:       [[], Validators.required],
      scope:              [''],
      objective:          [''],
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.typeOptions = this.types.map(t => ({ value: t, label: t }));
    this.departmentLookup.getNames().subscribe((departments) => {
      this.departments = departments.map(d => ({ id: d, name: d }));
      this.departmentList = [...this.departments];
    });
    this.standardsList = this.standards.map(s => ({ value: s, label: s }));

    this.api.getFromRoot<any>('company/businessuser/esign').subscribe(res => {
      const users = res?.data ?? res?.items ?? (Array.isArray(res) ? res : []);
      if (Array.isArray(users)) {
        this.userOptions = users.map(u => {
          const name = u.name || u.user_name || u.employee_name || `User ${u.id}`;
          return { value: name, label: name };
        });
      }
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`audits/${this.id}`).subscribe(item => {
        this.form.patchValue({
          ...item,
          planned_date:       item.planned_date ? item.planned_date.substring(0, 10) : '',
          type:               item.type               ? [{ value: item.type,               label: item.type }]               : [],
          department:         item.department         ? [{ id:    item.department,         name:  item.department }]         : [],
          standard_reference: item.standard_reference ? [{ value: item.standard_reference, label: item.standard_reference }] : [],
          lead_auditor:       item.lead_auditor       ? [{ value: item.lead_auditor,       label: item.lead_auditor }]       : [],
          audit_team:         item.audit_team         ? item.audit_team.split(', ').map((t: string) => ({ value: t, label: t })) : [],
        });
      });
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;

    // Read fresh from storage
    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.AUDIT_MANAGEMENT)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const raw = this.form.value;

    const extractSingle = (val: any, key: string): string => {
      if (Array.isArray(val)) return val.length ? (val[0][key] ?? val[0]) : '';
      return val ?? '';
    };
    const extractMulti = (val: any, key: string): string => {
      if (Array.isArray(val)) return val.map(v => v[key] ?? v).join(', ');
      return val ?? '';
    };

    const payload: any = {
      ...raw,
      type:               extractSingle(raw.type, 'value'),
      department:         extractSingle(raw.department, 'id'),
      standard_reference: extractSingle(raw.standard_reference, 'value'),
      lead_auditor:       extractSingle(raw.lead_auditor, 'value'),
      audit_team:         extractMulti(raw.audit_team, 'value'),
      esign_status:       this.esign_status,
    };

    const req = this.isEdit
      ? this.api.put(`audits/${this.id}`, payload)
      : this.api.post('audits', payload);

    req.subscribe({
      next: (res: any) => {
        this.loading = false;
        const body = res?.body ?? res;
        this.toastr.success(this.isEdit ? 'Audit updated successfully.' : 'Audit planned successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.AUDIT_MANAGEMENT) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          const savedId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.router.navigate(['/qms/audits', savedId]);
        }
      },
      error: (e: any) => {
        this.toastr.error(e.error?.message || 'Error saving audit.');
        this.loading = false;
      },
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.AUDIT_MANAGEMENT,  // 605
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/audits']);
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

  isFieldInvalid(name: string) {
    const f = this.form.get(name);
    return !!(f && f.invalid && (f.dirty || f.touched));
  }
}
