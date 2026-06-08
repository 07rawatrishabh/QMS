import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';
import { WorkflowValidationService } from '../../../service/workflow-validation.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-oos-oot-detail',
  templateUrl: './oos-oot-detail.component.html',
  styleUrl: './oos-oot-detail.component.scss',
})
export class OosOotDetailComponent implements OnInit {
  item: any = null;
  loadError = false;

  // E-sign
  signData: any = null;
  currentRecordId: any = null;

  // Phase I form fields
  p1: any = { phase1_review: '', phase1_calibration_ok: false, phase1_method_ok: false,
          phase1_analyst_error: false, phase1_conclusion: '', phase1_conclusion_boxed: [] };
  p1Conclusions = ['Proceed to Phase 2', 'Resolved', 'Invalidated'];
  p1ConclusionsMapped = this.p1Conclusions.map(x => ({ id: x, label: x }));

  // Phase II form fields
  p2: any = { phase2_manufacturing_review: '', phase2_batch_record_review: '',
          phase2_root_cause: '', phase2_root_cause_method: '',
          phase2_impact_assessment: '', phase2_other_batches_affected: false,
          phase2_root_cause_method_boxed: [] };
  p2Methods = ['5Why', 'Fishbone', 'Brainstorming', 'Other'];
  p2MethodsMapped = this.p2Methods.map(x => ({ id: x, label: x }));

  // Approval / closure
  appr: any = { disposition: '', closure_comments: '', disposition_boxed: [] };
  dispositions = ['Invalid', 'LaboratoryError', 'ConfirmedOOS', 'ConfirmedOOT', 'Resolved'];
  dispositionsMapped = this.dispositions.map(x => ({ id: x, label: x }));

  // Link modules
  links = { deviation_id: null as any, capa_id: null as any,
            risk_id: null as any };
  deviations: any[] = []; capas: any[] = []; risks: any[] = [];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'label', // We'll map the labels in ngOnInit
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  readonly STEPS = ['Draft','Phase1Investigation','Phase2Investigation','PendingApproval','Closed'];

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    public auth: AuthService,
    private toastr: ToastrService,
    private workflow: WorkflowValidationService,
    private router: Router
  ) {}

  formSubmitted = false;

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;

    let val: any;
    if (fieldName === 'phase1_conclusion') val = this.p1.phase1_conclusion;
    else if (fieldName === 'phase1_review') val = this.p1.phase1_review;
    else if (fieldName === 'phase2_root_cause') val = this.p2.phase2_root_cause;
    else if (fieldName === 'disposition') val = this.appr.disposition;
    else return false;

    if (val === undefined || val === null) return true;
    if (typeof val === 'string' && val.trim() === '') return true;
    
    return false;
  }

  ngOnInit() {
    this.load();
  }

  load() {
    this.item = null;
    this.loadError = false;
    this.api.get<any>(`oos-oot/${this.route.snapshot.paramMap.get('id')}`).subscribe({
      next: r => {
      this.item = r;
      // Box the values for multiselect
      if (r.deviation_id) this.links.deviation_id = [{ id: r.deviation_id, label: `${r.deviation?.deviation_id || 'DEV'} — ${r.deviation?.title || ''}` }];
      if (r.capa_id)      this.links.capa_id      = [{ id: r.capa_id, label: `${r.capa?.capa_id || 'CAPA'} — ${r.capa?.title || ''}` }];
      if (r.risk_id)      this.links.risk_id      = [{ id: r.risk_id, label: `${r.risk?.risk_id || 'RISK'} — ${r.risk?.title || ''}` }];
      
      if (r.phase1_conclusion) {
        this.p1.phase1_conclusion = r.phase1_conclusion;
        this.p1.phase1_conclusion_boxed = [{ id: r.phase1_conclusion, label: r.phase1_conclusion }];
      }
      if (r.phase2_root_cause_method) {
        this.p2.phase2_root_cause_method = r.phase2_root_cause_method;
        this.p2.phase2_root_cause_method_boxed = [{ id: r.phase2_root_cause_method, label: r.phase2_root_cause_method }];
      }
      if (r.phase2_manufacturing_review) this.p2.phase2_manufacturing_review = r.phase2_manufacturing_review;
      if (r.phase2_batch_record_review) this.p2.phase2_batch_record_review = r.phase2_batch_record_review;
      if (r.phase2_root_cause) this.p2.phase2_root_cause = r.phase2_root_cause;
      if (r.phase2_impact_assessment) this.p2.phase2_impact_assessment = r.phase2_impact_assessment;
      if (r.phase2_other_batches_affected) this.p2.phase2_other_batches_affected = r.phase2_other_batches_affected;
      },
      error: () => { this.loadError = true; },
    });

    this.api.get<any>('deviations', { pageSize: 500 }).subscribe(res => {
      const items = res.items || res;
      this.deviations = Array.isArray(items) ? items.map((d: any) => ({ 
        id: d.id, 
        label: `${d.deviation_id || 'DEV'} — ${d.title || 'Untitled'}` 
      })) : [];
    });
    this.api.get<any>('capas', { pageSize: 500 }).subscribe(res => {
      const items = res.items || res;
      this.capas = Array.isArray(items) ? items.map((c: any) => ({ 
        id: c.id, 
        label: `${c.capa_id || 'CAPA'} — ${c.title || 'Untitled'}` 
      })) : [];
    });
    this.api.get<any>('risks', { pageSize: 500 }).subscribe(res => {
      const items = res.items || res;
      this.risks = Array.isArray(items) ? items.map((rk: any) => ({ 
        id: rk.id, 
        label: `${rk.risk_id || 'RISK'} — ${rk.title || 'Untitled'}` 
      })) : [];
    });
  }

  stepIndex() {
    const idx = this.STEPS.indexOf(this.item?.status ?? 'Draft');
    return Math.max(0, idx);
  }

  action(endpoint: string, body: any = {}) {
    this.formSubmitted = true;
    
    // Determine target status for validation
    const currentStatus = this.item?.status || 'Draft';
    const nextStatus = this.workflow.getNextStatus('oos', currentStatus);
    
    // Target phase for validation
    const targetPhase = (endpoint === 'approve') ? 'Closed' : 
                        (endpoint === 'reject') ? '' : 
                        (endpoint === 'submit-phase1') ? 'Phase1Investigation' :
                        nextStatus;

    if (targetPhase) {
      const reqFields = this.workflow.getRequiredFieldsForPhase('oos', targetPhase);
      const missing = reqFields.filter(f => this.isFieldInvalid(f));

      if (missing.length > 0) {
        this.toastr.error('Please fill all required fields');
        return;
      }
    }

    this.api.postAction(`oos-oot/${this.item.id}/${endpoint}`, body).subscribe({
      next: (response: any) => { 
        this.formSubmitted = false;
        if (endpoint === 'submit-phase1' && response.signature_id) {
          this.getPendingSignatureDetails(response.signature_id, this.item.id);
        } else {
          this.toastr.success('Updated'); 
          this.load(); 
        }
      },
      error: e => {
        this.formSubmitted = false;
        this.toastr.error(e.error?.message || 'Error');
      },
    });
  }

  onP1Select(ev: any) { this.p1.phase1_conclusion = ev.id; }
  onP2Select(ev: any) { this.p2.phase2_root_cause_method = ev.id; }
  onApprSelect(ev: any) { this.appr.disposition = ev.id; }

  saveLinks() {
    const payload = {
      deviation_id: Array.isArray(this.links.deviation_id) && this.links.deviation_id.length > 0 ? this.links.deviation_id[0].id : null,
      capa_id: Array.isArray(this.links.capa_id) && this.links.capa_id.length > 0 ? this.links.capa_id[0].id : null,
      risk_id: Array.isArray(this.links.risk_id) && this.links.risk_id.length > 0 ? this.links.risk_id[0].id : null
    };
    this.api.put(`oos-oot/${this.item.id}/links`, payload).subscribe({
      next: () => { this.toastr.success('Links saved'); this.load(); },
      error: e => this.toastr.error(e.error?.message || 'Error'),
    });
  }

  submitPhase1()   { this.action('submit-phase1'); }
  completePhase1() { this.action('complete-phase1', this.p1); }
  completePhase2() { this.action('complete-phase2', this.p2); }
  approve()        { this.action('approve', this.appr); }

  statusLabel(s: string) {
    const m: Record<string, string> = {
      Draft: 'Draft', Phase1Investigation: 'Phase I Investigation',
      Phase2Investigation: 'Phase II Investigation', PendingApproval: 'Pending Approval',
      Closed: 'Closed', Invalidated: 'Invalidated',
    };
    return m[s] ?? s;
  }

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.OOS_OOT,  // 603
      process_id: processId,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/oos-oot']);
  }

  get isOos()  { return this.item?.event_type === 'OOS'; }
  get isOot()  { return this.item?.event_type === 'OOT'; }
  get inSpec() {
    if (!this.item) return true;
    const { observed_result, specification_min, specification_max } = this.item;
    if (specification_min != null && observed_result < specification_min) return false;
    if (specification_max != null && observed_result > specification_max) return false;
    return true;
  }
}
