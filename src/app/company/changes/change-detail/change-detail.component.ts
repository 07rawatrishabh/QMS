import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../service/api-service/api-service.service';
import { Change } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { RelatedRecordsComponent } from '../../../components/related-records/related-records.component';
import { AuditTrailWidgetComponent } from '../../../components/audit-trail/audit-trail.component';
import { WorkflowValidationService } from '../../../service/workflow-validation.service';
import { ToastrService } from 'ngx-toastr';

interface TrainingRecord {
  id: number;
  training_id: string;
  name: string;
  status: string;
  date?: string;
}

const PHASE_ORDER = ['Proposal', 'Assessment', 'Accepted', 'Implementation', 'Approved'];

@Component({
  selector: 'app-change-detail',
  templateUrl: './change-detail.component.html',
  styleUrl: './change-detail.component.css',
})
export class ChangeDetailComponent implements OnInit {
  item: Change | null = null;
  training: TrainingRecord | null = null;
  PHASE_ORDER = PHASE_ORDER;
  relatedRecords: any[] = [];
  approvalPending = false;
  pendingMessage = '';
  loadError = '';
  sopOptions: Array<{ id: number | string; itemName: string }> = [];
  selectedSopReferences: Array<{ id: number | string; itemName: string }> = [];
  sopDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: false,
    itemsShowLimit: 3,
    selectAllText: 'Select All',
    unSelectAllText: 'Clear',
  };

  // Phase 1 → Assessment action model
  assess = {
    risk_level: 'Medium',
    review_committee: '',
    assessment: '',
    risk_justification: '',
  };

  // Phase 2 → Acceptance action model
  acceptData = {
    acceptance_conditions: '',
  };

  rejectData = {
    rejection_reason: '',
  };

  // Phase 3 → Implementation action model
  implement = {
    implementation: '',
    sop_references: '',
    validation_summary: '',
    implementation_notes: '',
  };

  // Phase 4 → Approval action model
  approveData = {
    closure_comments: '',
    post_change_review_date: '',
  };

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public auth: AuthService,
    private toastr: ToastrService,
    private workflow: WorkflowValidationService,
  ) {}

  ngOnInit() {
    this.loadSops();
    this.load();
  }

  loadSops() {
    this.api.get('api/v1/sops', true).subscribe({
      next: (response: any) => {
        const body = response?.body ?? response;
        const items = body?.items ?? body?.data ?? body ?? [];
        this.sopOptions = items.map((sop: any) => {
          const code = sop.sop_number || sop.document_id || sop.document_number || sop.sop_id || '';
          const title = sop.title || sop.name || `SOP ${sop.id}`;
          return {
            id: sop.id ?? title,
            itemName: code ? `[${code}] ${title}` : title,
          };
        });
      },
      error: () => {
        this.sopOptions = [];
      },
    });
  }

  load() {
    this.loadError = '';
    const id = this.route.snapshot.paramMap.get('id');
    this.api.get(`api/v1/changes/${id}`, true).subscribe({
      next: (response: any) => {
        const r = response?.body ?? response;
        this.item = r;
        this.approvalPending = false;
        if (r.training_required && this.phaseReached('Implementation')) {
          this.loadTraining();
        } else {
          this.training = null;
        }
        this.loadRelatedRecords();
      },
      error: (e) => {
        this.item = null;
        this.training = null;
        this.relatedRecords = [];
        this.loadError = e.error?.message || 'Unable to load change record';
        this.toastr.error(this.loadError);
      },
    });
  }

  loadTraining() {
    if (!this.item) return;
    this.api.get(`api/v1/trainings?change_id=${this.item.id}`, true).subscribe({
      next: (response: any) => {
        const result = response?.body ?? response;
        const items = result.items ?? result.rows ?? (Array.isArray(result) ? result : []);
        this.training = items[0] || null;
        this.loadRelatedRecords();
      },
      error: () => { this.training = null; },
    });
  }

  loadRelatedRecords() {
    if (!this.item) return;
    const records: any[] = [];

    if (this.item.capa_id) {
      this.api.get(`api/v1/capas/${this.item.capa_id}`, true).subscribe({
        next: (response: any) => {
          const capa = response?.body ?? response;
          records.push({ id: capa.id, displayId: capa.capa_id, title: capa.title, status: capa.status, type: 'capa' });
          if (this.training) {
            records.push({ id: this.training!.id, displayId: this.training!.training_id, title: this.training!.name, status: this.training!.status, type: 'training' });
          }
          this.relatedRecords = [...records];
        },
        error: () => {
          if (this.training) {
            this.relatedRecords = [{ id: this.training.id, displayId: this.training.training_id, title: this.training.name, status: this.training.status, type: 'training' }];
          }
        },
      });
    } else if (this.training) {
      this.relatedRecords = [{ id: this.training.id, displayId: this.training.training_id, title: this.training.name, status: this.training.status, type: 'training' }];
    } else {
      this.relatedRecords = [];
    }
  }

  stepIndex(): number {
    if (this.item?.status === 'Rejected') return PHASE_ORDER.indexOf('Assessment');
    return Math.max(0, PHASE_ORDER.indexOf(this.item?.status || 'Proposal'));
  }

  phaseReached(phase: string): boolean {
    if (this.item?.status === 'Rejected') {
      return PHASE_ORDER.indexOf('Assessment') >= PHASE_ORDER.indexOf(phase);
    }
    return PHASE_ORDER.indexOf(this.item?.status || 'Proposal') >= PHASE_ORDER.indexOf(phase);
  }

  riskIcon(level: string | undefined): string {
    switch (level) {
      case 'Critical': return 'dangerous';
      case 'High':     return 'warning';
      case 'Medium':   return 'info';
      case 'Low':      return 'check_circle';
      default:         return 'help_outline';
    }
  }

  riskIconStyle(level: string | undefined): string {
    switch (level) {
      case 'Critical': return 'background:#fef2f2;color:#dc2626;';
      case 'High':     return 'background:#fff7ed;color:#ea580c;';
      case 'Medium':   return 'background:#fefce8;color:#ca8a04;';
      case 'Low':      return 'background:#f0fdf4;color:#16a34a;';
      default:         return 'background:#f3f4f6;color:#6b7280;';
    }
  }

  promptReject() {
    const reason = prompt('Reason for rejecting this change:');
    if (reason === null || reason.trim() === '') return;
    this.action('reject', { rejection_reason: reason });
  }

  syncSopReferences() {
    this.implement.sop_references = (this.selectedSopReferences || [])
      .map((item) => item.itemName)
      .join(', ');
  }

  formSubmitted = false;

  action(ep: string, body: any = {}) {
    this.formSubmitted = true;
    
    // Determine target status for validation
    const currentStatus = this.item?.status || 'Proposal';
    const nextStatus = this.workflow.getNextStatus('change', currentStatus);
    
    // Target phase for validation
    const targetPhase = (ep === 'approve') ? 'Approved' : 
                        (ep === 'reject') ? '' : 
                        nextStatus;

    if (targetPhase) {
      const reqFields = this.workflow.getRequiredFieldsForPhase('change', targetPhase);
      const missing = reqFields.filter(f => this.isFieldInvalid(f));

      if (missing.length > 0) {
        this.toastr.error('Please fill all required fields');
        return;
      }
    }

    this.approvalPending = false;
    this.api.post(`api/v1/changes/${this.item!.id}/${ep}`, body, true).subscribe({
      next: (response: any) => {
        this.formSubmitted = false;
        const res = response?.body ?? response;
        if (res?.approvalPending) {
          this.approvalPending = true;
          this.pendingMessage = res.message;
          this.toastr.info(res.message);
        } else {
          this.toastr.success(res?.message || 'Updated');
        }
        this.load();
      },
      error: (e) => {
        this.formSubmitted = false;
        this.toastr.error(e.error?.message || 'Error');
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;

    let val: any;
    if (fieldName === 'assessment') val = this.assess.assessment;
    else if (fieldName === 'risk_level') val = this.assess.risk_level;
    else if (fieldName === 'implementation') val = this.implement.implementation;
    else if (fieldName === 'validation_summary') val = this.implement.validation_summary;
    else return false;

    // Special case for validation_summary: only required if item.validation_required is true
    if (fieldName === 'validation_summary' && !this.item?.validation_required) {
      return false;
    }

    if (val === undefined || val === null) return true;
    if (typeof val === 'string' && val.trim() === '') return true;
    
    return false;
  }
}
