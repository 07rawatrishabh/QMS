import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';

const PHASE_ORDER = ['Planned', 'In Progress', 'Findings Recorded', 'Under Review', 'Approved'];

interface Finding {
  id?: number;
  finding_type: string;
  clause: string;
  department: string;
  description: string;
  evidence: string;
  response: string;
  target_date: string;
  status: string;
  capa_id?: number;
  capa_title?: string;
}

interface SelectOption { value: string; label: string; }

@Component({
  selector: 'app-audit-detail',
  templateUrl: './audit-detail.component.html',
  styleUrl: './audit-detail.component.scss',
})
export class AuditDetailComponent implements OnInit {
  item: any = null;
  PHASE_ORDER = PHASE_ORDER;

  approvalPending  = false;
  pendingMessage   = '';
  approvalComments = '';

  startData = { actual_date: '' };

  findingsData = {
    findings_summary: '',
    observations:     '',
    recommendations:  '',
  };

  reviewData = { review_comments: '' };

  showFindingForm   = false;
  savingFinding     = false;
  editingFindingIdx: number | null = null;
  findingDraft: any = {
    finding_type: [{ value: 'Minor NC', label: 'Minor NC' }],
    clause: '',
    department: [],
    description: '',
    evidence: '',
    response: '',
    target_date: '',
    status: [{ value: 'Open', label: 'Open' }],
  };

  findingTypes   = ['Major NC', 'Minor NC', 'Observation', 'Opportunity for Improvement'];
  findingStatuses = ['Open', 'In Progress', 'Closed'];
  departmentList: { id: string; name: string }[] = [];

  findingTypeOptions: SelectOption[] = [];
  findingStatusOptions: SelectOption[] = [];

  findingTypeDropdownSettings = {
    singleSelection: true,
    idField: 'value',
    textField: 'label',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 1,
    allowSearchFilter: false,
    closeDropDownOnSelection: true,
  };

  findingStatusDropdownSettings = {
    singleSelection: true,
    idField: 'value',
    textField: 'label',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 1,
    allowSearchFilter: false,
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

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public  auth: AuthService,
    private snack: MatSnackBar,
    private departmentLookup: DepartmentLookupService,
  ) {}

  ngOnInit() {
    this.findingTypeOptions = this.findingTypes.map(t => ({ value: t, label: t }));
    this.findingStatusOptions = this.findingStatuses.map(s => ({ value: s, label: s }));
    this.departmentLookup.getNames().subscribe((departments) => {
      this.departmentList = departments.map(d => ({ id: d, name: d }));
    });
    this.load();
  }

  load() {
    const id = this.route.snapshot.paramMap.get('id');
    this.api.get<any>(`audits/${id}`).subscribe(item => {
      this.item = item;
      // pre-fill phase 2 form from saved data so edits persist across reloads
      this.findingsData.findings_summary = item.findings_summary || '';
      this.findingsData.observations     = item.observations     || '';
      this.findingsData.recommendations  = item.recommendations  || '';
      this.reviewData.review_comments    = item.review_comments  || '';
    });
  }

  // ── Phase helpers ─────────────────────────────────────────────────────────────

  phaseIndex(status: string) { return PHASE_ORDER.indexOf(status); }
  currentIdx()  { return Math.max(0, this.phaseIndex(this.item?.status || 'Planned')); }
  isDone(i: number)    { return i < this.currentIdx(); }
  isActive(i: number)  { return i === this.currentIdx(); }
  isPending(i: number) { return i > this.currentIdx(); }
  phaseReached(phase: string) { return this.phaseIndex(this.item?.status) >= this.phaseIndex(phase); }

  // ── Action dispatcher ─────────────────────────────────────────────────────────

  action(ep: string, body: any = {}) {
    this.approvalPending = false;
    this.api.postAction(`audits/${this.item.id}/${ep}`, body).subscribe({
      next: (r: any) => {
        if (r?.approvalPending) {
          this.approvalPending = true;
          this.pendingMessage  = r.message;
          this.snack.open(r.message, '', { duration: 4000 });
        } else {
          this.snack.open(r?.message || 'Updated', '', { duration: 2500 });
        }
        this.load();
      },
      error: (e: any) => this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }),
    });
  }

  promptReject() {
    const reason = prompt('Reason for sending back:');
    if (reason === null) return;
    this.action('reject', { rejection_reason: reason });
  }

  // ── Finding helpers ───────────────────────────────────────────────────────────

  emptyFinding(): any {
    return {
      finding_type: [{ value: 'Minor NC', label: 'Minor NC' }],
      clause: '',
      department: [],
      description: '',
      evidence: '',
      response: '',
      target_date: '',
      status: [{ value: 'Open', label: 'Open' }],
    };
  }

  get findings(): Finding[] { return this.item?.findings || []; }
  get majorCount() { return this.findings.filter((f: any) => f.finding_type === 'Major NC').length; }
  get minorCount()  { return this.findings.filter((f: any) => f.finding_type === 'Minor NC').length; }
  get obsCount()    { return this.findings.filter((f: any) => f.finding_type === 'Observation').length; }
  get ofiCount()    { return this.findings.filter((f: any) => f.finding_type === 'Opportunity for Improvement').length; }

  findingBadgeClass(type: string) {
    return { 'Major NC': 'danger', 'Minor NC': 'warning', 'Observation': 'info', 'Opportunity for Improvement': 'success' }[type] || 'secondary';
  }

  canEditFindings() {
    return this.item?.status === 'In Progress';
  }

  openFindingForm() {
    this.findingDraft = this.emptyFinding();
    this.editingFindingIdx = null;
    this.showFindingForm = true;
  }

  editFinding(i: number) {
    const f = this.findings[i];
    // ng-multiselect-dropdown needs arrays of objects; convert the stored strings back.
    this.findingDraft = {
      ...f,
      finding_type: f.finding_type ? [{ value: f.finding_type, label: f.finding_type }] as any : [],
      department:   f.department   ? [{ id: f.department,       name: f.department }]       as any : [],
      status:       f.status       ? [{ value: f.status,        label: f.status }]        as any : [],
    };
    this.editingFindingIdx = i;
    this.showFindingForm = true;
  }

  cancelFinding() {
    this.showFindingForm = false;
    this.editingFindingIdx = null;
    this.findingDraft = this.emptyFinding();
  }

  saveFinding() {
    if (!this.findingDraft.description?.trim()) {
      this.snack.open('Description is required', '', { duration: 2500 });
      return;
    }
    this.savingFinding = true;
    const id = this.item.id;

    // ng-multiselect-dropdown (singleSelection) stores values as arrays of objects.
    // Extract the primitive string before sending to the backend.
    const extractSingle = (val: any, key: string): string => {
      if (Array.isArray(val)) return val.length ? (val[0][key] ?? val[0]) : '';
      return val ?? '';
    };

    const payload = {
      ...this.findingDraft,
      finding_type: extractSingle(this.findingDraft.finding_type, 'value'),
      department:   extractSingle(this.findingDraft.department,   'id'),
      status:       extractSingle(this.findingDraft.status,       'value'),
    };

    if (this.editingFindingIdx !== null && this.findings[this.editingFindingIdx]?.id) {
      const fid = this.findings[this.editingFindingIdx].id;
      this.api.put(`audits/${id}/findings/${fid}`, payload).subscribe({
        next: () => { this.cancelFinding(); this.savingFinding = false; this.load(); },
        error: (e: any) => { this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }); this.savingFinding = false; },
      });
    } else {
      this.api.post(`audits/${id}/findings`, payload).subscribe({
        next: () => { this.cancelFinding(); this.savingFinding = false; this.load(); },
        error: (e: any) => { this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }); this.savingFinding = false; },
      });
    }
  }

  deleteFinding(i: number) {
    if (!confirm('Delete this finding?')) return;
    const f = this.findings[i];
    if (f.id) {
      this.api.delete(`audits/${this.item.id}/findings/${f.id}`).subscribe({
        next: () => { this.snack.open('Deleted', '', { duration: 2000 }); this.load(); },
        error: (e: any) => this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }),
      });
    }
  }

  onEvidenceFilesSelected(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      const names = Array.from(files).map((f: any) => f.name).join(', ');
      const current = this.findingDraft.evidence || '';
      const separator = current && !current.endsWith('\n') ? '\n' : '';
      this.findingDraft.evidence = `${current}${separator}[Attached Files: ${names}]`;
      // Reset input so the same files can be selected again if needed
      event.target.value = '';
    }
  }

  createCapaFromFinding(finding: Finding) {
    if (!finding.id) {
      this.snack.open('Please save the finding first', '', { duration: 2500 });
      return;
    }

    // Navigate to CAPA form with pre-filled data from audit finding
    const queryParams = {
      source_type: 'Audit',
      source_no: this.item.audit_id,
      title: `CAPA for Audit Finding: ${finding.finding_type} - ${finding.clause || 'N/A'}`,
      root_cause: finding.description,
      owner: this.item.lead_auditor || '',
      audit_id: this.item.id,
      audit_finding_id: finding.id,
      return_to: this.router.url,
    };

    this.router.navigate(['/qms/capas/new'], { queryParams });
  }

  viewCapa(capaId: number) {
    this.router.navigate(['/qms/capas', capaId]);
  }
}
