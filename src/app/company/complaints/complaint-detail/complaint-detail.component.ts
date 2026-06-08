import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { RelatedRecordsComponent } from '../../../components/related-records/related-records.component';
import { AuditTrailWidgetComponent } from '../../../components/audit-trail/audit-trail.component';
import { WorkflowValidationService } from '../../../service/workflow-validation.service';

@Component({
  selector: 'app-complaint-detail',
  templateUrl: './complaint-detail.component.html',
  styleUrl: './complaint-detail.component.css',
})
export class ComplaintDetailComponent implements OnInit {
  complaint: any = null;
  id!: string;
  investigationNotes = '';
  resolution = '';
  requiresCAPA: any[] = [];
  capaJustification = '';
  relatedRecords: any[] = [];
  formSubmitted = false;

  capaOptions = [
    { id: 'yes', itemName: 'Yes, CAPA Required' },
    { id: 'no', itemName: 'No, CAPA Not Required' }
  ];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: false,
    closeDropDownOnSelection: true
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private snack: MatSnackBar,
    private workflow: WorkflowValidationService,
  ) {}

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;
    if (fieldName === 'investigationNotes') return !this.investigationNotes?.trim();
    if (fieldName === 'requiresCAPA') return !this.requiresCAPA || this.requiresCAPA.length === 0;
    if (fieldName === 'resolution') return !this.resolution?.trim();
    return false;
  }

  get capaRequiredSelected(): boolean {
    return this.requiresCAPA?.[0]?.id === 'yes';
  }

  get hasCreatedCapa(): boolean {
    return this.relatedRecords.some((record) => record.type === 'capa');
  }

  get canMarkResolved(): boolean {
    return !this.capaRequiredSelected || this.hasCreatedCapa;
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.loadComplaint();
  }

  private get decisionCacheKey(): string {
    return `complaintDecision:${this.id}`;
  }

  loadComplaint() {
    this.api.get<any>(`complaints/${this.id}`).subscribe((data) => {
      this.complaint = data;
      const cachedDecision = this.getCachedDecision();
      const requiresCapa = typeof data.requires_capa === 'boolean'
        ? data.requires_capa
        : cachedDecision?.requires_capa;
      this.investigationNotes = data.investigation_notes || cachedDecision?.investigation_notes || '';
      this.requiresCAPA = typeof requiresCapa === 'boolean'
        ? [requiresCapa ? this.capaOptions[0] : this.capaOptions[1]]
        : [];
      this.capaJustification = data.capa_justification || cachedDecision?.capa_justification || '';
      this.resolution = data.resolution || cachedDecision?.resolution || '';
      this.loadRelatedRecords();
    });
  }

  loadRelatedRecords() {
    this.api.get<any>('capas', { complaint_id: this.complaint.id }).subscribe({
      next: (result) => {
        const list = result.items || result.rows || (Array.isArray(result) ? result : []);
        this.relatedRecords = list.map((c: any) => ({
          id: c.id,
          displayId: c.capa_id,
          title: c.title,
          status: c.status,
          type: 'capa',
        }));
      },
      error: () => { this.relatedRecords = []; },
    });
  }

  resolve() {
    this.formSubmitted = true;
    const reqFields = ['investigationNotes', 'requiresCAPA', 'resolution'];
    const invalid = reqFields.filter(f => this.isFieldInvalid(f));
    
    if (invalid.length > 0) {
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }

    if (this.capaRequiredSelected && !this.hasCreatedCapa) {
      this.snack.open('Create a CAPA record before marking this complaint as resolved', '', { duration: 3000 });
      return;
    }

    this.api.post(`complaints/${this.id}/resolve`, { 
      resolution: this.resolution,
      investigation_notes: this.investigationNotes,
      requires_capa: this.capaRequiredSelected,
      capa_justification: this.capaJustification
    }).subscribe({
      next: () => { 
        this.formSubmitted = false;
        this.snack.open('Resolved', '', { duration: 2000 }); 
        this.loadComplaint(); 
      },
      error: (e) => {
        this.formSubmitted = false;
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
      },
    });
  }

  close() {
    if (!confirm('Close this complaint?')) return;
    this.api.post(`complaints/${this.id}/close`, {}).subscribe({
      next: () => { this.snack.open('Closed', '', { duration: 2000 }); this.loadComplaint(); },
      error: (e) => this.snack.open(e.error?.message || 'Error', '', { duration: 3000 }),
    });
  }

  private buildDecisionPayload() {
    return {
      title: this.complaint.title,
      description: this.complaint.description,
      customer_name: this.complaint.customer_name,
      customer_contact: this.complaint.customer_contact,
      product_id: this.complaint.product_id,
      severity: this.complaint.severity,
      investigation_notes: this.investigationNotes.trim(),
      requires_capa: this.capaRequiredSelected,
      capa_justification: this.capaJustification,
      resolution: this.resolution,
    };
  }

  private cacheDecision() {
    localStorage.setItem(this.decisionCacheKey, JSON.stringify({
      investigation_notes: this.investigationNotes.trim(),
      requires_capa: this.capaRequiredSelected,
      capa_justification: this.capaJustification,
      resolution: this.resolution,
    }));
  }

  private getCachedDecision(): any | null {
    const cached = localStorage.getItem(this.decisionCacheKey);
    if (!cached) return null;
    try {
      return JSON.parse(cached);
    } catch {
      return null;
    }
  }

  private saveDecisionBeforeCapa(onSaved: () => void) {
    this.cacheDecision();
    this.api.put(`complaints/${this.id}`, this.buildDecisionPayload()).subscribe({
      next: (updated: any) => {
        this.complaint = updated;
        onSaved();
      },
      error: (e) => {
        this.formSubmitted = false;
        this.snack.open(e.error?.message || 'Error saving complaint details', '', { duration: 3000 });
      },
    });
  }

  createCapa() {
    this.formSubmitted = true;
    if (this.isFieldInvalid('investigationNotes') || this.isFieldInvalid('requiresCAPA')) {
      this.snack.open('Please fill all required fields', '', { duration: 2000 });
      return;
    }

    this.saveDecisionBeforeCapa(() => {
      // Create CAPA from complaint with pre-filled data (smart auto-fill)
      const capaData = {
        root_cause: this.investigationNotes.trim(),
        corrective_action: 'To be determined',
        preventive_action: 'To be determined',
        owner: this.complaint.customer_contact ?? this.complaint.customer_name ?? '', // Smart: auto-fill owner from complaint
      };

      this.api.post(`capas/from-complaint/${this.complaint.id}`, capaData).subscribe({
        next: (capa: any) => {
          this.formSubmitted = false;
          this.snack.open(`CAPA ${capa.capa_id} created successfully`, '', { duration: 2000 });
          this.loadRelatedRecords();
          this.router.navigate(['/qms/capas', capa.id]);
        },
        error: (e) => {
          this.formSubmitted = false;
          this.snack.open(e.error?.message || 'Error creating CAPA', '', { duration: 3000 });
        },
      });
    });
  }

}
