import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../../service/api.service';
import { Capa } from '../../../models';
import { AuthService } from '../../../service/auth.service';
import { RelatedRecordsComponent } from '../../../components/related-records/related-records.component';
import { AuditTrailWidgetComponent } from '../../../components/audit-trail/audit-trail.component';
import { WorkflowValidationService } from '../../../service/workflow-validation.service';

const PHASE_ORDER = ['Determination', 'Assessment', 'Accepted', 'Implementation', 'Approved'];

@Component({
  selector: 'app-capa-detail',
  templateUrl: './capa-detail.component.html',
  styleUrl: './capa-detail.component.css',
})
export class CapaDetailComponent implements OnInit {
  item: Capa | null = null;
  PHASE_ORDER = PHASE_ORDER;
  assessment = '';
  implementation = '';
  effectivenessCheck = '';
  relatedRecords: any[] = [];
  hasLinkedChange = false;
  creatingChange = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private workflow: WorkflowValidationService,
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.api.get<Capa>(`capas/${this.route.snapshot.paramMap.get('id')}`).subscribe(r => {
      this.item = r;
      this.loadRelatedRecords();
    });
  }

  loadRelatedRecords() {
    if (!this.item) return;
    const records: any[] = [];

    // Load source deviation if linked
    if (this.item.deviation_id) {
      this.api.get<any>(`deviations/${this.item.deviation_id}`).subscribe({
        next: (dev) => {
          records.push({ id: dev.id, displayId: dev.deviation_id, title: dev.title, status: dev.status, type: 'deviation' });
          this.relatedRecords = [...records];
        },
        error: () => {},
      });
    }

    // Load source audit if linked
    if ((this.item as any).audit_id) {
      this.api.get<any>(`audits/${(this.item as any).audit_id}`).subscribe({
        next: (audit) => {
          records.push({ id: audit.id, displayId: audit.audit_id, title: audit.title, status: audit.status, type: 'audit' });
          this.relatedRecords = [...records];
        },
        error: () => {},
      });
    }

    // Load linked changes
    this.api.get<any[]>('changes', { capa_id: this.item.id }).subscribe({
      next: (changes) => {
        const list = Array.isArray(changes) ? changes : (changes as any)?.rows || [];
        this.hasLinkedChange = list.length > 0;
        list.forEach((c: any) => {
          records.push({ id: c.id, displayId: c.change_id, title: c.title, status: c.status, type: 'change' });
        });
        this.relatedRecords = [...records];
      },
      error: () => {},
    });
  }

  createChangeFromCapa() {
    if (!this.item) return;
    this.router.navigate(['/qms/changes/new'], { queryParams: { from_capa: this.item.id } });
  }

  stepIndex(): number {
    return Math.max(0, PHASE_ORDER.indexOf(this.item?.status || 'Determination'));
  }

  phaseReached(phase: string): boolean {
    return PHASE_ORDER.indexOf(this.item?.status || 'Determination') >= PHASE_ORDER.indexOf(phase);
  }

  formSubmitted = false;

  action(ep: string, body: any = {}) {
    this.formSubmitted = true;
    
    // Determine target status for validation
    const currentStatus = this.item?.status || 'Determination';
    const nextStatus = this.workflow.getNextStatus('capa', currentStatus);
    
    // Target phase for validation
    const targetPhase = (ep === 'approve') ? 'Approved' : nextStatus;

    if (targetPhase) {
      const reqFields = this.workflow.getRequiredFieldsForPhase('capa', targetPhase);
      const missing = reqFields.filter(f => this.isFieldInvalid(f));

      if (missing.length > 0) {
        this.snack.open('Please fill all required fields', '', { duration: 3000 });
        return;
      }
    }

    this.api.postAction(`capas/${this.item!.id}/${ep}`, body).subscribe({
      next: (response: any) => {
        this.formSubmitted = false;
        this.snack.open(response?.message || 'Updated', '', { duration: 2500 });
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

    let val: any;
    if (fieldName === 'assessment') val = this.assessment;
    else if (fieldName === 'implementation') val = this.implementation;
    else if (fieldName === 'effectiveness_check') val = this.effectivenessCheck;
    else return false;

    if (val === undefined || val === null) return true;
    if (typeof val === 'string' && val.trim() === '') return true;
    
    return false;
  }
}
