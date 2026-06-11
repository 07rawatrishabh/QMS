import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../../../service/api.service';
import { ApiService as LegacyApiService } from 'src/app/service/api-service/api-service.service';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';

@Component({
  selector: 'app-maintenance-form',
  templateUrl: './maintenance-form.component.html',
  styleUrls: ['./maintenance-form.component.scss'],
})
export class MaintenanceFormComponent implements OnInit {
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

  assets: any[] = [];
  users: any[] = [];
  sops: any[] = [];
  requestedUsers: any[] = [];

  types      = ['Preventive', 'Corrective', 'Breakdown', 'Calibration', 'Inspection', 'Cleaning', 'Validation Support'];
  priorities = ['Low', 'Medium', 'High', 'Critical'];
  sources    = ['Planned PM', 'Operator Request', 'Breakdown', 'Audit Finding', 'Calibration Due', 'QA Request'];

  typeList       = this.toDropdownList(this.types);
  priorityList   = this.toDropdownList(this.priorities);
  sourceList     = this.toDropdownList(this.sources);
  assetList:       any[] = [];
  userList:        any[] = [];
  requestedByList: any[] = [];
  sopList:         any[] = [];
  departmentList:  any[] = [];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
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
    private _ai: AiAssistantService,
    private departmentLookup: DepartmentLookupService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      title:              ['', Validators.required],
      type:               [[], Validators.required],
      priority:           [[], Validators.required],
      asset_id:           [null, Validators.required],
      scheduled_date:     ['', Validators.required],
      planned_start:      ['', Validators.required],
      planned_end:        ['', Validators.required],
      work_order_source:  [[]],
      department:         [[]],
      requested_by:       [[]],
      assigned_to:        [null, Validators.required],
      supervisor:         [null],
      sop_reference:      [null, Validators.required],
      procedure_version:  [''],
      description:        ['', Validators.required],
      qa_review_required: [false],

      // Planning decisions — captured up-front, like Audit's scope/objective
      shutdown_required:         [false],
      loto_required:             [false],
      safety_permit_required:    [false],
      estimated_downtime_minutes: [null],
      estimated_cost:             [null],
      ppe_required:              [[]],
      tools_required:            [''],
      spare_parts_required:      [''],
    });
  }

  ppeOptions = [
    'Safety Helmet', 'Safety Shoes', 'Safety Goggles', 'Face Shield',
    'Hand Gloves', 'Chemical Gloves', 'Respirator / Mask',
    'Ear Protection', 'Apron', 'Fall Protection Harness',
  ].map(v => ({ id: v, itemName: v }));

  ppeDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    selectAllText: 'Select All',
    unSelectAllText: 'Clear',
    itemsShowLimit: 3,
  };

  ngOnInit() {
    this.getEsignAccessModules();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    forkJoin({
      assets:       this.api.get<any>('assets', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      users:        this.api.get<any>('users',  { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      sops:         this.api.get<any>('sops',   { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      departments:  this.departmentLookup.getDropdownOptions('name').pipe(catchError(() => of([]))),
      requestedUsers: this.api.getFromRoot<any>('company/businessuser/esign').pipe(catchError(() => of({ data: [] }))),
    }).subscribe(({ assets, users, sops, departments, requestedUsers }) => {
      this.assets       = assets.items ?? assets ?? [];
      this.requestedUsers = (requestedUsers.data ?? requestedUsers.items ?? requestedUsers ?? []).map((u: any) => this.mapUserOption(u));
      this.users        = this.requestedUsers.length
        ? this.requestedUsers
        : (users.items ?? users ?? []).map((u: any) => this.mapUserOption(u));
      this.sops         = (sops.items ?? sops ?? []).map((s: any) => this.mapSopOption(s));

      this.assetList       = this.assets.map((a: any) => ({ id: a.id, itemName: `${a.asset_id || a.id} - ${a.name}` }));
      this.userList        = this.users.map(u => ({ id: u.value, itemName: u.label }));
      this.requestedByList = this.userList;
      this.sopList         = this.sops.map(s => ({ id: s.value, itemName: s.label }));
      this.departmentList  = departments;

      if (this.isEdit) { this.loadRecord(); }
    });
  }

  loadRecord() {
    this.api.get<any>(`maintenance/${this.id}`).subscribe((item) => {
      this.form.patchValue({
        title:             item.title || '',
        type:              this.toSelectedList(item.type, this.typeList),
        priority:          this.toSelectedList(item.priority, this.priorityList),
        asset_id:          this.toSelectedList(item.asset_id, this.assetList),
        scheduled_date:    item.scheduled_date ? String(item.scheduled_date).slice(0, 10) : '',
        planned_start:     this.toDateTimeInput(item.planned_start),
        planned_end:       this.toDateTimeInput(item.planned_end),
        work_order_source: this.toSelectedList(item.work_order_source, this.sourceList),
        department:        this.toSelectedList(item.department, this.departmentList),
        requested_by:      this.toSelectedList(this.findOptionValue(this.requestedUsers, item.requested_by), this.requestedByList),
        assigned_to:       this.toSelectedList(this.findOptionValue(this.users, item.assigned_to), this.userList),
        supervisor:        this.toSelectedList(this.findOptionValue(this.users, item.supervisor), this.userList),
        sop_reference:     this.toSelectedList(this.findOptionValue(this.sops, item.sop_reference), this.sopList),
        procedure_version: item.procedure_version || '',
        description:       item.description || '',
        qa_review_required: !!item.qa_review_required,

        shutdown_required:      !!item.shutdown_required,
        loto_required:          !!item.loto_required,
        safety_permit_required: !!item.safety_permit_required,
        estimated_downtime_minutes: item.estimated_downtime_minutes ?? null,
        estimated_cost:             item.estimated_cost ?? null,
        ppe_required:           this.ppeToSelectedList(item.ppe_required),
        tools_required:         item.tools_required       || '',
        spare_parts_required:   item.spare_parts_required || '',
      });
    });
  }

  private ppeToSelectedList(value: string | null | undefined) {
    if (!value) return [];
    return String(value).split(',').map(v => v.trim()).filter(Boolean).map((v) => {
      const match = this.ppeOptions.find(o => o.id === v || o.itemName === v);
      return match ?? { id: v, itemName: v };
    });
  }

  onSopChange() {
    const sopId = this.getSelectedId(this.form.value.sop_reference);
    const sop = this.sops.find(s => s.value === sopId);
    if (sop && !this.form.value.procedure_version) {
      this.form.patchValue({ procedure_version: sop.version || '' });
    }
  }

  onAssetChange() {
    const assetId = this.getSelectedId(this.form.value.asset_id);
    const asset = this.assets.find(a => String(a.id) === String(assetId));
    if (!asset) { return; }
    this.form.patchValue({
      department: this.form.value.department?.length
        ? this.form.value.department
        : this.toSelectedList(asset.equipment_category, this.departmentList),
    });
  }

  isFieldInvalid(name: string): boolean {
    const f = this.form.get(name);
    return !!(f && f.invalid && (f.dirty || f.touched));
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
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.MAINTENANCE)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const payload: any = { ...this.buildPayload(), esign_status: this.esign_status };
    const req = this.isEdit
      ? this.api.put(`maintenance/${this.id}`, payload)
      : this.api.post('maintenance', payload);

    req.subscribe({
      next: (res: any) => {
        this.loading = false;
        const body = res?.body ?? res;
        this.toastr.success(this.isEdit ? 'Work order updated successfully.' : 'Work order scheduled successfully.');

        if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.MAINTENANCE) && ![0, 1, 2].includes(roleId)) {
          this.processId = body.process_id;
          this.currentRecordId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.getPendingSignatureDetails(this.processId);
        } else {
          const savedId = this.isEdit ? this.id : (body.data?.id || body.id);
          this.router.navigate(['/qms/maintenance', savedId]);
        }
      },
      error: (e: any) => {
        this.toastr.error(e.error?.message || 'Error saving work order.');
        this.loading = false;
      },
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.MAINTENANCE,  // 606
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/maintenance']);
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

  private buildPayload() {
    const v = this.form.value;
    return {
      title:              v.title,
      type:               this.getSelectedId(v.type),
      priority:           this.getSelectedId(v.priority),
      asset_id:           this.getSelectedId(v.asset_id) || null,
      scheduled_date:     v.scheduled_date || null,
      planned_start:      v.planned_start  || null,
      planned_end:        v.planned_end    || null,
      work_order_source:  this.getSelectedId(v.work_order_source),
      department:         this.getSelectedId(v.department),
      requested_by:       this.getSelectedLabel(this.requestedUsers, v.requested_by),
      assigned_to:        this.getSelectedLabel(this.users, v.assigned_to),
      supervisor:         this.getSelectedLabel(this.users, v.supervisor),
      sop_reference:      this.getSelectedLabel(this.sops, v.sop_reference),
      procedure_version:  v.procedure_version,
      description:        v.description,
      qa_review_required: !!v.qa_review_required,

      shutdown_required:      !!v.shutdown_required,
      loto_required:          !!v.loto_required,
      safety_permit_required: !!v.safety_permit_required,
      estimated_downtime_minutes: v.estimated_downtime_minutes || null,
      estimated_cost:             v.estimated_cost || null,
      ppe_required:           Array.isArray(v.ppe_required)
        ? v.ppe_required.map((o: any) => o.id || o.itemName || o).join(', ')
        : (v.ppe_required || ''),
      tools_required:         v.tools_required || '',
      spare_parts_required:   v.spare_parts_required || '',
    };
  }

  // ── Dropdown helpers ──────────────────────────────────────────────────────────

  private mapUserOption(user: any) {
    const name = user.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || `User ${user.id}`;
    const role = user.role_name || user.company_role?.name || user.role?.name || user.designation || '';
    return { value: String(user.id ?? name), label: role ? `${name} - ${role}` : name };
  }

  private mapSopOption(sop: any) {
    const code  = sop.sop_number || sop.sop_id || sop.document_number || '';
    const title = sop.title || sop.name || `SOP ${sop.id}`;
    return { value: String(sop.id ?? title), label: code ? `[${code}] ${title}` : title, version: sop.version || sop.revision || '' };
  }

  private findOptionValue(options: any[], savedValue: string | null | undefined): string | null {
    if (!savedValue) { return null; }
    const match = options.find(o => o.value === String(savedValue) || o.label === savedValue);
    return match ? match.value : String(savedValue);
  }

  private getSelectedId(value: any): string {
    if (Array.isArray(value)) { return value[0]?.id ?? ''; }
    return value ?? '';
  }

  private getSelectedLabel(options: any[], value: any): string {
    const id = this.getSelectedId(value);
    if (!id) { return ''; }
    return options.find(o => o.value === String(id))?.label || String(id);
  }

  private toDropdownList(values: string[]) {
    return values.map(v => ({ id: v, itemName: v }));
  }

  private toSelectedList(value: any, options: any[]) {
    if (Array.isArray(value)) { return value; }
    if (value === undefined || value === null || value === '') { return []; }
    const match = options.find(o => String(o.id) === String(value) || o.itemName === value);
    return match ? [match] : [{ id: value, itemName: String(value) }];
  }

  private toDateTimeInput(value: string | null | undefined): string {
    if (!value) { return ''; }
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) { return ''; }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}
