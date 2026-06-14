import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ToastrService } from 'ngx-toastr';
import { ApiService } from '../../../../service/api.service';

const PHASE_ORDER = ['Identification', 'Investigation & Closure', 'Approved'];

@Component({
  selector: 'app-incident-detail',
  templateUrl: './incident-detail.component.html',
  styleUrl: './incident-detail.component.css',
})
export class IncidentDetailComponent implements OnInit {
  item: any = null;
  PHASE_ORDER = PHASE_ORDER;
  loading = false;
  id: string | null = null;

  investigate = {
    assigned_to:         [] as any[],
    due_date:            '',
    root_cause_category: [] as any[],
    corrective_action:   '',
    preventive_action:   '',
    create_capa:         false as boolean,
  };

  rootCauseCategoryList = [
    { id: 'Man',         itemName: 'Man (Human Error)' },
    { id: 'Machine',     itemName: 'Machine (Equipment)' },
    { id: 'Method',      itemName: 'Method (Procedure)' },
    { id: 'Material',    itemName: 'Material (Raw Material)' },
    { id: 'Environment', itemName: 'Environment (Working Conditions)' },
  ];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private snack: MatSnackBar,
    private toastr: ToastrService,
  ) {}

  formSubmitted = false;

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;
    if (fieldName === 'assigned_to')         return !this.investigate.assigned_to?.length;
    if (fieldName === 'due_date')            return !this.investigate.due_date;
    if (fieldName === 'root_cause_category') return !this.investigate.root_cause_category?.length;
    if (fieldName === 'corrective_action')   return !this.investigate.corrective_action?.trim();
    if (fieldName === 'preventive_action')   return !this.investigate.preventive_action?.trim();
    return false;
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.load();
  }

  load() {
    if (!this.id) return;
    this.api.get<any>(`incidents/${this.id}`).subscribe({
      next: (item) => { this.item = item; },
      error: () => this.toastr.error('Failed to load incident.'),
    });
  }

  currentStepIndex(): number {
    if (!this.item) return 0;
    if (this.item.status === 'Approved' || this.item.status === 'Closed') return 2;
    if (this.item.status === 'Under Investigation' || this.item.status === 'Pending Closure') return 1;
    return 0;
  }

  isStepDone(i: number): boolean    { return i < this.currentStepIndex(); }
  isStepActive(i: number): boolean  { return i === this.currentStepIndex(); }
  isStepPending(i: number): boolean { return i > this.currentStepIndex(); }

  submitInvestigation() {
    this.formSubmitted = true;
    if (['assigned_to', 'due_date', 'root_cause_category', 'corrective_action', 'preventive_action']
        .some(f => this.isFieldInvalid(f))) {
      this.snack.open('Please fill all required investigation fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const payload = {
      assigned_to:       this.investigate.assigned_to[0]?.id || '',
      due_date:          this.investigate.due_date,
      root_cause:        this.investigate.root_cause_category[0]?.id || '',
      corrective_action: this.investigate.corrective_action,
      preventive_action: this.investigate.preventive_action,
    };
    this.api.put(`incidents/${this.id}`, payload).subscribe({
      next: () => {
        this.loading = false;
        this.formSubmitted = false;
        this.toastr.success('Investigation submitted successfully.');
        this.load();
      },
      error: (e: any) => {
        this.loading = false;
        this.toastr.error(e.error?.message || 'Error');
      },
    });
  }

  close() {
    this.loading = true;
    this.api.postAction(`incidents/${this.id}/close`).subscribe({
      next: () => {
        this.loading = false;
        this.toastr.success('Incident closed.');
        this.load();
      },
      error: (e: any) => {
        this.loading = false;
        this.toastr.error(e.error?.message || 'Error');
      },
    });
  }
}
