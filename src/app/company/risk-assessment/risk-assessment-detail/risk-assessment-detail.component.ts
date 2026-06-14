import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NgMultiselectDropdownModule } from '../../../ng-multiselect-dropdown/ng-multiselect-dropdown.module';
import { ApiService } from '../../../service/api.service';

const PHASE_ORDER = [
  'Initial Assessment',
  'Assignment & Impact',
  'Review',
  'Approval'
];

type Option = { id: any; itemName: string };

@Component({
  selector: 'app-risk-assessment-detail',
  templateUrl: './risk-assessment-detail.component.html',
  styleUrl: './risk-assessment-detail.component.css',
})
export class RiskAssessmentDetailComponent implements OnInit {
  item: any = null;
  PHASE_ORDER = PHASE_ORDER;
  loading = false;
  id: string | null = null;
  formSubmitted = false;

  review = {
    assigned_to: [] as any[],
    action_due_date: '',
    linked_module: [] as any[],
    review_due_date: '',
    affected_product: [] as any[],
    affected_batch: '',
    affected_equipment: [] as any[],
    approved_by: [] as any[],
    status: 'Under Review'
  };

  userList: Option[] = [];
  productList: Option[] = [];
  batchList: Option[] = [];
  equipmentList: Option[] = [];
  linkedModuleList: Option[] = [
    { id: 'Deviation', itemName: 'Deviation' },
    { id: 'Incident', itemName: 'Incident' },
    { id: 'Change Control', itemName: 'Change Control' }
  ];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private snack: MatSnackBar,
  ) {}

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.loadUsers();
    this.loadReferenceData();
    this.load();
  }

  load() {
    this.loading = true;
    this.api.get<any>(`risk-assessments/${this.id}`).subscribe({
      next: (data) => {
        this.item = data;
        this.review = {
          assigned_to: this.toSelected(data.assigned_to, this.userList),
          action_due_date: data.action_due_date ? String(data.action_due_date).slice(0, 10) : '',
          linked_module: this.toSelected(data.linked_module, this.linkedModuleList),
          review_due_date: data.review_due_date ? String(data.review_due_date).slice(0, 10) : '',
          affected_product: this.toSelected(data.affected_product, this.productList),
          affected_batch: data.affected_batch || '',
          affected_equipment: this.toSelected(data.affected_equipment, this.equipmentList),
          approved_by: this.toSelected(data.approved_by, this.userList),
          status: 'Under Review',
        };
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this.snack.open(error.error?.message || 'Unable to load risk assessment', '', { duration: 3000 });
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    if (!this.formSubmitted) return false;
    if (fieldName === 'assigned_to') return !this.review.assigned_to?.length;
    if (fieldName === 'action_due_date') return !this.review.action_due_date;
    if (fieldName === 'review_due_date') return !this.review.review_due_date;
    if (fieldName === 'approved_by') return !this.review.approved_by?.length;
    return false;
  }

  currentStepIndex(): number {
    if (!this.item) return 0;
    if (this.item.status === 'Approved') return 4;
    if (this.item.status === 'Under Review') return 3;
    if (this.item.status === 'Review Submitted') return 2;
    return 1;
  }

  isStepDone(i: number): boolean {
    return i < this.currentStepIndex() - 1;
  }

  isStepActive(i: number): boolean {
    return i === this.currentStepIndex() - 1;
  }

  isStepPending(i: number): boolean {
    return i > this.currentStepIndex() - 1;
  }

  getRiskLevelClass(level: string): string {
    if (level === 'High') return 'opt-high';
    if (level === 'Medium') return 'opt-medium';
    return 'opt-low';
  }

  submitReview() {
    this.formSubmitted = true;
    if (this.isFieldInvalid('assigned_to') || this.isFieldInvalid('action_due_date') || this.isFieldInvalid('review_due_date')) {
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }

    this.loading = true;
    const payload = {
      assigned_to: this.selectedName(this.review.assigned_to),
      action_due_date: this.review.action_due_date,
      linked_module: this.selectedName(this.review.linked_module),
      review_due_date: this.review.review_due_date,
      affected_product: this.selectedName(this.review.affected_product),
      affected_batch: this.review.affected_batch || null,
      affected_equipment: this.selectedName(this.review.affected_equipment),
    };

    this.api.post(`risk-assessments/${this.id}/assign`, payload).subscribe({
      next: (item) => {
        this.item = item;
        this.formSubmitted = false;
        this.snack.open('Assignment & Impact Assessment submitted successfully', '', { duration: 3000 });
        this.loading = false;
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Unable to submit assignment', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  submitForApproval() {
    this.loading = true;
    this.api.post(`risk-assessments/${this.id}/submit-approval`, {}).subscribe({
      next: (item) => {
        this.item = item;
        this.snack.open('Review completed and submitted for approval', '', { duration: 3000 });
        this.loading = false;
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Unable to submit for approval', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  approve() {
    this.formSubmitted = true;
    if (this.isFieldInvalid('approved_by')) {
      this.snack.open('Please select approving authority', '', { duration: 3000 });
      return;
    }

    this.loading = true;
    this.api.post(`risk-assessments/${this.id}/approve`, {
      approved_by: this.selectedName(this.review.approved_by),
    }).subscribe({
      next: (item) => {
        this.item = item;
        this.formSubmitted = false;
        this.snack.open('Risk assessment approved successfully', '', { duration: 3000 });
        this.loading = false;
      },
      error: (error) => {
        this.snack.open(error.error?.message || 'Unable to approve risk assessment', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  formatDate(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  private loadUsers() {
    this.api.getFromRoot<any>('company/businessuser/dropdown').subscribe({
      next: (res) => {
        const users = res?.data ?? res?.items ?? res ?? [];
        this.userList = users.map((u: any) => ({
          id: String(u.id),
          itemName: u.name || u.user_name || u.employee_name || `User ${u.id}`,
        }));
      },
      error: () => {
        this.userList = [];
      },
    });
  }

  private loadReferenceData() {
    this.api.getFromRoot<any>('company/product/esign').subscribe({
      next: (res) => {
        const items = res?.data ?? res?.items ?? res ?? [];
        this.productList = items.map((p: any) => ({
          id: p.id ?? p.product_id ?? p.name,
          itemName: p.name || p.product_name || p.sku || String(p.id),
        }));
      },
      error: () => {
        this.productList = [];
      },
    });

    this.api.get<any>('assets', { pageSize: 1000 }).subscribe({
      next: (res) => {
        const items = res?.items ?? res ?? [];
        this.equipmentList = items.map((a: any) => ({
          id: a.id ?? a.asset_id ?? a.name,
          itemName: a.asset_id ? `${a.asset_id} - ${a.name || ''}` : (a.name || String(a.id)),
        }));
      },
      error: () => {
        this.equipmentList = [];
      },
    });
  }

  onProductSelect(item: Option) {
    // No longer cleared/loading batches as Affected Batch is now a text field
  }

  onProductDeselect() {
    // No longer cleared as Affected Batch is now a text field
  }


  private selectedName(value: any): any {
    return Array.isArray(value) ? (value[0]?.itemName ?? value[0]?.id ?? null) : (value?.itemName ?? value?.id ?? value ?? null);
  }

  private toSelected(value: any, list: Option[]) {
    if (value === null || value === undefined || value === '') return [];
    const found = list.find((item) => String(item.id) === String(value) || item.itemName === value);
    return found ? [found] : [{ id: value, itemName: String(value) }];
  }
}
