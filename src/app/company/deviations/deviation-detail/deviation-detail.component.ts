import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Subscription, filter } from 'rxjs';
import { ApiService } from '../../../service/api.service';
import { environment } from '../../../../environments/environment';
import { Deviation } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { RelatedRecordsComponent } from '../../../components/related-records/related-records.component';
import { AuditTrailWidgetComponent } from '../../../components/audit-trail/audit-trail.component';
import { WorkflowValidationService } from '../../../service/workflow-validation.service';

const PHASE_ORDER = [
  'Identification',
  'Classification',
  'Investigation',
  'Impact Assessment',
  'CAPA & Acceptance',
  'Resolution',
  'QA Review',
  'Approved',
];

@Component({
  selector: 'app-deviation-detail',
  templateUrl: './deviation-detail.component.html',
  styleUrl: './deviation-detail.component.scss',
})
export class DeviationDetailComponent implements OnInit, OnDestroy {
  private routerSub?: Subscription;
  item: Deviation | null = null;
  PHASE_ORDER = PHASE_ORDER;
  approvalComments = '';
  approvalPending = false;
  pendingMessage = '';
  relatedRecords: any[] = [];
  hasLinkedCapa = false;
  capaCheckDone = false;

  classify   = { severity: 'Major', classification_notes: '' };
  investigate = {
    root_cause_category: [] as any[], root_cause_detail: '', investigation_method: [] as any[],
    investigation_owner: [] as any[], investigation_team: [] as any[], due_date: '',
    qa_reviewer: [] as any[], evaluation: '', investigation_summary: '',
  };
  impact = {
    product_impact: 'None', patient_safety_impact: 'None', regulatory_impact: 'None',
    market_impact: 'None', material_impact: 'None',
    batch_disposition: '', batches_affected: '',
  };
  acceptance = { capa_required: false as boolean, capa_justification: '' };
  resolve = {
    resolution: '',
    effectiveness_check_required: false as boolean, effectiveness_check_date: '',
  };
  qaReview = { qa_review_comments: '' };

  rootCauseCategories = ['Human Error', 'Equipment Failure', 'Material Defect', 'Process Gap', 'Environmental Condition', 'Documentation Error', 'Supplier Issue', 'Other'];
  investigationMethods = ['5-Why', 'Fishbone / Ishikawa', 'FMEA', 'Control Chart', 'Fault Tree Analysis', 'Other'];
  impactLevels = ['None', 'Low', 'Medium', 'High', 'Critical'];
  batchDispositions = ['Release', 'Hold', 'Reject', 'Quarantine', 'Destroy'];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  multiDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'itemName',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 3,
    allowSearchFilter: true
  };

  rootCauseCategoryList: any[] = [];
  investigationMethodList: any[] = [];
  usersList: any[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private http: HttpClient,
    public auth: AuthService,
    private snack: MatSnackBar,
    private workflow: WorkflowValidationService,
  ) {}

  ngOnInit() {
    this.rootCauseCategoryList = this.rootCauseCategories.map(c => ({ id: c, itemName: c }));
    this.investigationMethodList = this.investigationMethods.map(m => ({ id: m, itemName: m }));
    this.loadUsers();
    this.load();
    // Reload related records (hasLinkedCapa) whenever user navigates back to this page
    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.item) this.loadRelatedRecords();
    });
  }

  ngOnDestroy() {
    this.routerSub?.unsubscribe();
  }

  loadUsers() {
    const token = localStorage.getItem('access_token') || '';
    this.http.get<any[]>(`${environment.apiURL}company/businessuser/esign`, {
      headers: { 'x-access-token': token }
    }).subscribe({
      next: (res: any) => {
        const list = res?.data ?? (Array.isArray(res) ? res : []);
        this.usersList = list.map((u: any) => ({
          id: u.id,
          itemName: u.name || u.email || `User ${u.id}`
        }));
      },
      error: () => { this.usersList = []; }
    });
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id');
    this.api.get<Deviation>(`deviations/${id}`).subscribe((item) => {
      this.item = item;
      if (item.severity) this.classify.severity = item.severity;
      // Lock CAPA as required for Critical and Major severities
      if (item.severity === 'Critical' || item.severity === 'Major') {
        this.acceptance.capa_required = true;
      }
      this.loadRelatedRecords();
    });
  }

  loadRelatedRecords() {
    if (!this.item) return;
    const deviationId = Number(this.item.id);
    this.capaCheckDone = false;
    this.api.get<any>('capas', { deviation_id: deviationId, pageSize: 1000 }).subscribe({
      next: (capas: any) => {
        let list: any[] = [];
        if (Array.isArray(capas)) {
          list = capas;
        } else if (Array.isArray(capas?.items)) {
          list = capas.items;
        } else if (Array.isArray(capas?.rows)) {
          list = capas.rows;
        } else if (typeof capas?.total === 'number' && capas.total > 0) {
          // fallback: total says there are records but items missing — still flag as linked
          list = [{}];
        }
        this.hasLinkedCapa = list.length > 0;
        this.capaCheckDone = true;
        this.relatedRecords = list.filter(c => c.id).map((c: any) => ({
          id: c.id,
          displayId: c.capa_id,
          title: c.title,
          status: c.status,
          type: 'capa',
        }));
      },
      error: () => { this.relatedRecords = []; this.hasLinkedCapa = false; this.capaCheckDone = true; },
    });
  }

  createCapaFromDeviation() {
    if (!this.item) return;
    this.router.navigate(['/qms/capas/new'], {
      queryParams: {
        title: `CAPA for: ${this.item.title}`,
        source_type: 'Deviation',
        source_no: this.item.deviation_id,
        deviation_id: this.item.id,
        product_id: this.item.product_id ?? '',
        root_cause: this.item.root_cause_detail ?? '',
        owner: this.item.identified_by ?? '',
        return_to: this.router.url,
      }
    });
  }

  phaseReached(phase: string): boolean {
    const current = PHASE_ORDER.indexOf(this.item?.status || 'Identification');
    const target   = PHASE_ORDER.indexOf(phase);
    return target >= 0 && current >= target;
  }

  currentStepIndex(): number {
    return Math.max(0, PHASE_ORDER.indexOf(this.item?.status || 'Identification'));
  }

  isStepDone(i: number): boolean {
    return i < this.currentStepIndex();
  }

  isStepActive(i: number): boolean {
    return i === this.currentStepIndex();
  }

  isStepPending(i: number): boolean {
    return i > this.currentStepIndex();
  }

  formSubmitted = false;

  action(ep: string, body: any = {}) {
    this.formSubmitted = true;
    this.approvalPending = false;

    // Determine target status for validation
    const currentStatus = this.item?.status || 'Identification';
    const nextStatus = this.workflow.getNextStatus('deviation', currentStatus);
    
    // We validate against the fields required to REACH the next phase
    const targetPhase = (ep === 'approve') ? 'Approved' : 
                        (ep === 'reject') ? '' : // Reject has its own prompt validation
                        nextStatus;

    if (targetPhase) {
      const reqFields = this.workflow.getRequiredFieldsForPhase('deviation', targetPhase);
      const missing = reqFields.filter(f => this.isFieldInvalid(f));

      if (missing.length > 0) {
        this.snack.open('Please fill all required fields', '', { duration: 3000 });
        return;
      }
    }

    const payload = { ...body };
    // Auto-extract ID from single/multi-select arrays
    for (const key of Object.keys(payload)) {
      if (Array.isArray(payload[key]) && payload[key].length > 0 && payload[key][0].id !== undefined) {
        payload[key] = payload[key].map((x: any) => x.id).join(', ');
      } else if (Array.isArray(payload[key]) && payload[key].length === 0) {
        payload[key] = null;
      }
    }

    this.api.postAction(`deviations/${this.item!.id}/${ep}`, payload).subscribe({
      next: (response: any) => {
        this.formSubmitted = false;
        if (response?.approvalPending) {
          this.approvalPending = true;
          this.pendingMessage = response.message;
          this.snack.open(response.message, '', { duration: 4000 });
        } else {
          this.snack.open(response?.message || 'Updated', '', { duration: 2500 });
        }
        this.load();
      },
      error: (e) => {
        this.formSubmitted = false;
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;

    // Map fields to their respective data objects
    let val: any;
    if (fieldName in this.classify) val = (this.classify as any)[fieldName];
    else if (fieldName in this.investigate) val = (this.investigate as any)[fieldName];
    else if (fieldName in this.impact) val = (this.impact as any)[fieldName];
    else if (fieldName in this.acceptance) val = (this.acceptance as any)[fieldName];
    else if (fieldName in this.resolve) val = (this.resolve as any)[fieldName];
    else if (fieldName in this.qaReview) val = (this.qaReview as any)[fieldName];
    else return false;

    if (val === undefined || val === null) return true;
    if (typeof val === 'string' && val.trim() === '') return true;
    if (Array.isArray(val) && val.length === 0) return true;
    if (typeof val === 'boolean') return false; // Booleans are usually valid if present

    return false;
  }

  /**
   * Resolve a comma-separated UUID string to human-readable names.
   * Falls back to the raw value when the UUID is not in usersList.
   */
  resolveUsers(value: string | null | undefined): string {
    if (!value) return '—';
    return value
      .split(',')
      .map(v => v.trim())
      .map(id => {
        const found = this.usersList.find(u => u.id === id);
        return found ? found.itemName : id;
      })
      .join(', ');
  }

  rejectModalOpen = false;
  rejectReason = '';
  rejectReasonTouched = false;
  rejectReasons = [
    'Incomplete root cause analysis',
    'Missing supporting evidence',
    'Incorrect batch disposition',
    'Investigation summary insufficient',
    'CAPA justification not acceptable',
    'Resolution not clearly documented',
  ];

  confirmReject() {
    this.rejectReasonTouched = true;
    if (!this.rejectReason.trim()) return;
    this.rejectModalOpen = false;
    this.action('reject', { rejection_reason: this.rejectReason });
    this.rejectReason = '';
    this.rejectReasonTouched = false;
  }

  promptReject() {
    this.rejectModalOpen = true;
  }
}
