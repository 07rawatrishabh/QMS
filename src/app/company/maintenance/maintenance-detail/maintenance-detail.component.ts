import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { MaintenanceRecord } from '../../../models';

const PHASE_ORDER = ['Planning', 'Impact & Safety', 'GMP Controls', 'Execution', 'QA Review'];

interface DropOpt { id: string; itemName: string; }

// Map DB status → phase index (0-based)
const STATUS_TO_PHASE: Record<string, number> = {
  Scheduled:    0,
  Overdue:      0,
  ImpactSafety: 1,
  GmpControls:  2,
  Execution:    3,
  QAReview:     4,
  OnHold:       3,  // held during execution
  Completed:    5,  // past all phases
  Cancelled:    -1,
};

const PHASE_ICONS = [
  'event_note',
  'health_and_safety',
  'verified_user',
  'build_circle',
  'rate_review',
];

@Component({
  selector: 'app-maintenance-detail',
  templateUrl: './maintenance-detail.component.html',
  styleUrl: './maintenance-detail.component.scss',
})
export class MaintenanceDetailComponent implements OnInit {
  item: MaintenanceRecord | null = null;
  PHASE_ORDER = PHASE_ORDER;
  saving = false;
  // Which phase forms have already been prefilled from the server — prevents
  // load() after an action from overwriting in-progress user input.
  private prefilled = new Set<string>();

  // Phase 1 – Start work (mirrors Audit's startData)
  planData = {
    actual_start: '',
  };

  // Phase 2 – Impact & Safety
  safetyData = {
    equipment_status_before: [] as DropOpt[],
    equipment_status_after:  [] as DropOpt[],
    production_impact:       [] as DropOpt[],
    batch_no: '', lot_number: '', product_name: '',
  };

  // Phase 3 – GMP Controls
  gmpData = {
    cleaning_required: false, cleaning_verified_by: '',
    calibration_required: false, calibration_reference: '',
    calibration_due_date: '',
    checklist: '', acceptance_criteria: '',
  };

  // Phase 4 – Execution completion
  execData = {
    completion_result: [] as DropOpt[],
    notes: '',
    actual_end: '', actual_downtime_minutes: null as number | null,
    labor_hours: null as number | null, actual_cost: null as number | null,
    spare_parts_used: '', next_due_date: '',
    failure_code: '', root_cause: '', corrective_action: '', preventive_action: '',
  };

  // Phase 5 – QA Review
  qaData = {
    qa_reviewer: '', qa_disposition: [] as DropOpt[],
    attachment_reference: '', qa_review_comments: '',
  };

  // ── Option catalogues for dropdowns ────────────────────────────────────────
  ppeOptions: DropOpt[] = [
    'Safety Helmet', 'Safety Shoes', 'Safety Goggles', 'Face Shield',
    'Hand Gloves', 'Chemical Gloves', 'Respirator / Mask',
    'Ear Protection', 'Apron', 'Fall Protection Harness',
  ].map((v) => ({ id: v, itemName: v }));

  equipmentStatusOptions: DropOpt[] = [
    'Available', 'Running', 'Under Maintenance', 'Out of Service', 'Released',
  ].map((v) => ({ id: v, itemName: v }));

  productionImpactOptions: DropOpt[] = [
    'None', 'Line Shutdown', 'Reduced Capacity', 'Batch Hold', 'Quality Risk',
  ].map((v) => ({ id: v, itemName: v }));

  completionResultOptions: DropOpt[] = [
    'Successful', 'Partial', 'Failed', 'Rescheduled',
  ].map((v) => ({ id: v, itemName: v }));

  qaDispositionOptions: DropOpt[] = [
    'Released for Use', 'Conditional Release', 'Rejected', 'Under Review',
  ].map((v) => ({ id: v, itemName: v }));

  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: false,
    closeDropDownOnSelection: true,
    itemsShowLimit: 1,
  };

  multiDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    selectAllText: 'Select All',
    unSelectAllText: 'Clear',
    itemsShowLimit: 3,
  };

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private snack: MatSnackBar,
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id');
    this.api.get<MaintenanceRecord>(`maintenance/${id}`).subscribe((item) => {
      this.item = item;
      this.preFillForms(item);
    });
  }

  private preFillForms(item: MaintenanceRecord) {
    // Each phase is prefilled at most once so that a reload triggered by an
    // action (hold, resume, draft-save) does not wipe out the fields the user
    // is currently editing. The form for the *currently active* phase is only
    // prefilled the first time that phase is seen.
    const status = item.status || 'Scheduled';
    const phaseKey = ({
      Scheduled:    'plan',
      Overdue:      'plan',
      ImpactSafety: 'safety',
      GmpControls:  'gmp',
      Execution:    'exec',
      QAReview:     'qa',
    } as Record<string, string>)[status] ?? 'plan';

    if (!this.prefilled.has('plan') || phaseKey === 'plan') {
      this.prefillPlan(item);
      this.prefilled.add('plan');
    }
    if (!this.prefilled.has('safety') || phaseKey === 'safety') {
      this.prefillSafety(item);
      this.prefilled.add('safety');
    }
    if (!this.prefilled.has('gmp') || phaseKey === 'gmp') {
      this.prefillGmp(item);
      this.prefilled.add('gmp');
    }
    if (!this.prefilled.has('exec') || phaseKey === 'exec') {
      this.prefillExec(item);
      this.prefilled.add('exec');
    }
    if (!this.prefilled.has('qa') || phaseKey === 'qa') {
      this.prefillQa(item);
      this.prefilled.add('qa');
    }
  }

  private prefillPlan(_item: MaintenanceRecord) {
    // Phase 1 action is just "Start Work" — nothing to prefill.
    this.planData.actual_start = '';
  }

  private prefillSafety(item: MaintenanceRecord) {
    this.safetyData.equipment_status_before = this.toSingleSelected(item.equipment_status_before, this.equipmentStatusOptions);
    this.safetyData.equipment_status_after  = this.toSingleSelected(item.equipment_status_after,  this.equipmentStatusOptions);
    this.safetyData.production_impact       = this.toSingleSelected(item.production_impact,       this.productionImpactOptions);
    this.safetyData.batch_no    = item.batch_no    || '';
    this.safetyData.lot_number  = item.lot_number  || '';
    this.safetyData.product_name = item.product_name || '';
  }

  private prefillGmp(item: MaintenanceRecord) {
    this.gmpData.cleaning_required     = !!item.cleaning_required;
    this.gmpData.cleaning_verified_by  = item.cleaning_verified_by  || '';
    this.gmpData.calibration_required  = !!item.calibration_required;
    this.gmpData.calibration_reference = item.calibration_reference || '';
    this.gmpData.calibration_due_date  = item.calibration_due_date
      ? item.calibration_due_date.substring(0, 10) : '';
    this.gmpData.checklist          = item.checklist          || '';
    this.gmpData.acceptance_criteria = item.acceptance_criteria || '';
  }

  private prefillExec(item: MaintenanceRecord) {
    this.execData.completion_result = this.toSingleSelected(item.completion_result, this.completionResultOptions);
    this.execData.notes             = item.notes             || '';
    this.execData.actual_end        = item.actual_end
      ? this.toDateTimeLocal(item.actual_end) : '';
    this.execData.actual_downtime_minutes = item.actual_downtime_minutes ?? null;
    this.execData.labor_hours   = item.labor_hours   ?? null;
    this.execData.actual_cost   = item.actual_cost   ?? null;
    this.execData.spare_parts_used = item.spare_parts_used || '';
    this.execData.next_due_date = item.next_due_date
      ? item.next_due_date.substring(0, 10) : '';
    this.execData.failure_code       = item.failure_code       || '';
    this.execData.root_cause         = item.root_cause         || '';
    this.execData.corrective_action  = item.corrective_action  || '';
    this.execData.preventive_action  = item.preventive_action  || '';
  }

  private prefillQa(item: MaintenanceRecord) {
    this.qaData.qa_reviewer         = item.qa_reviewer || '';
    this.qaData.qa_disposition      = this.toSingleSelected(item.qa_disposition, this.qaDispositionOptions);
    this.qaData.attachment_reference = item.attachment_reference || '';
  }

  private toDateTimeLocal(value: string): string {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // ── Dropdown value helpers ────────────────────────────────────────────────
  private toSingleSelected(value: string | null | undefined, options: DropOpt[]): DropOpt[] {
    if (!value) return [];
    const match = options.find((o) => o.id === value || o.itemName === value);
    return match ? [match] : [{ id: value, itemName: value }];
  }

  private toMultiSelected(value: string | null | undefined, options: DropOpt[]): DropOpt[] {
    if (!value) return [];
    return String(value).split(',').map((v) => v.trim()).filter(Boolean).map((v) => {
      const match = options.find((o) => o.id === v || o.itemName === v);
      return match ?? { id: v, itemName: v };
    });
  }

  private extractSingle(value: DropOpt[] | string | null | undefined): string {
    if (Array.isArray(value)) return value.length ? value[0].id : '';
    return value ?? '';
  }

  private extractMulti(value: DropOpt[] | string | null | undefined): string {
    if (Array.isArray(value)) return value.map((o) => o.id).join(', ');
    return value ?? '';
  }

  label(status: string | undefined): string {
    if (!status) return '-';
    const map: Record<string, string> = {
      Scheduled:    'Scheduled',
      ImpactSafety: 'Impact & Safety',
      GmpControls:  'GMP Controls',
      Execution:    'Execution',
      QAReview:     'QA Review',
      OnHold:       'On Hold',
      Completed:    'Completed',
      Cancelled:    'Cancelled',
      Overdue:      'Overdue',
    };
    return map[status] ?? status;
  }

  phaseIcon(index: number): string {
    return PHASE_ICONS[index] ?? 'circle';
  }

  currentStepIndex(): number {
    const status = this.item?.status || 'Scheduled';
    return Math.min(STATUS_TO_PHASE[status] ?? 0, PHASE_ORDER.length - 1);
  }

  isStepDone(index: number): boolean {
    const cur = this.currentStepIndex();
    if (this.item?.status === 'Completed') return true;
    return index < cur;
  }

  isStepActive(index: number): boolean {
    if (this.item?.status === 'Completed') return false;
    return index === this.currentStepIndex();
  }

  isStepPending(index: number): boolean {
    if (this.item?.status === 'Completed') return false;
    return index > this.currentStepIndex();
  }

  phaseReached(status: string): boolean {
    const phaseMap: Record<string, number> = {
      Scheduled:    0,
      Overdue:      0,
      ImpactSafety: 1,
      GmpControls:  2,
      Execution:    3,
      QAReview:     4,
      Completed:    5,
    };
    const current = phaseMap[this.item?.status || 'Scheduled'] ?? 0;
    const target  = phaseMap[status] ?? 0;
    return current >= target;
  }

  action(endpoint: string, body: any = {}) {
    if (!this.item || this.saving) return;
    this.saving = true;

    this.api.postAction(`maintenance/${this.item.id}/${endpoint}`, body).subscribe({
      next: (res: any) => {
        this.snack.open(res?.message || 'Updated', '', { duration: 3000 });
        this.saving = false;
        this.load();
      },
      error: (e: any) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 4000 });
        this.saving = false;
      },
    });
  }

  // ── Phase submit handlers (extract dropdown values before sending) ────────
  submitPlan() {
    this.action('plan', { actual_start: this.planData.actual_start || null });
  }

  submitSafety() {
    this.action('assess-safety', {
      ...this.safetyData,
      equipment_status_before: this.extractSingle(this.safetyData.equipment_status_before),
      equipment_status_after:  this.extractSingle(this.safetyData.equipment_status_after),
      production_impact:       this.extractSingle(this.safetyData.production_impact),
    });
  }

  submitGmp() {
    this.action('gmp-controls', this.gmpData);
  }

  submitExecution() {
    const completion = this.extractSingle(this.execData.completion_result);
    if (!completion) {
      this.snack.open('Completion result is required', '', { duration: 2500 });
      return;
    }
    this.action('complete', {
      ...this.execData,
      completion_result: completion,
    });
  }

  submitQaClose() {
    const disposition = this.extractSingle(this.qaData.qa_disposition);
    if (!disposition) {
      this.snack.open('QA disposition is required', '', { duration: 2500 });
      return;
    }
    this.action('qa-close', {
      ...this.qaData,
      qa_disposition: disposition,
    });
  }

  promptCancel() {
    const reason = prompt('Reason for cancellation (optional):');
    if (reason === null) return;
    this.action('cancel', { reason });
  }

  promptHold() {
    const reason = prompt('Reason for placing on hold (optional):');
    if (reason === null) return;
    this.action('hold', { reason });
  }

  promptReject() {
    const reason = prompt('Reason for sending back to planner:');
    if (reason === null) return;
    this.action('reject', { rejection_reason: reason });
  }

  // ── Draft save for current phase (no status change) ─────────────────────
  saveDraft() {
    if (!this.item || this.saving) return;
    const status = this.item.status;
    let payload: any = {};
    if (status === 'Scheduled' || status === 'Overdue') {
      // Phase 1 has nothing to draft-save — planning data is edited via the Edit button.
      this.snack.open('Use Edit at the top to revise planning details', '', { duration: 2500 });
      return;
    } else if (status === 'ImpactSafety') {
      payload = {
        ...this.safetyData,
        equipment_status_before: this.extractSingle(this.safetyData.equipment_status_before),
        equipment_status_after:  this.extractSingle(this.safetyData.equipment_status_after),
        production_impact:       this.extractSingle(this.safetyData.production_impact),
      };
    } else if (status === 'GmpControls') {
      payload = { ...this.gmpData };
    } else if (status === 'Execution') {
      payload = {
        ...this.execData,
        completion_result: this.extractSingle(this.execData.completion_result),
      };
    } else if (status === 'QAReview') {
      payload = {
        ...this.qaData,
        qa_disposition: this.extractSingle(this.qaData.qa_disposition),
      };
    } else {
      return;
    }
    this.action('draft', payload);
  }

  canSendBack(): boolean {
    return ['ImpactSafety', 'GmpControls', 'Execution', 'QAReview', 'OnHold']
      .includes(this.item?.status ?? '');
  }

  canSaveDraft(): boolean {
    return ['Scheduled', 'Overdue', 'ImpactSafety', 'GmpControls', 'Execution', 'QAReview']
      .includes(this.item?.status ?? '');
  }

  canHold(): boolean {
    return ['Scheduled', 'Overdue', 'ImpactSafety', 'GmpControls', 'Execution'].includes(this.item?.status ?? '');
  }

  canResume(): boolean {
    return this.item?.status === 'OnHold';
  }

  canCancel(): boolean {
    return !['Completed', 'Cancelled'].includes(this.item?.status ?? '');
  }
}
