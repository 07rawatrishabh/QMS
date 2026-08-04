import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';

@Component({
  selector: 'app-approval-chain-form',
  templateUrl: './approval-chain-form.component.html',
  styleUrl: './approval-chain-form.component.css',
})
export class ApprovalChainFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  loading = false;
  id: string | null = null;

  modules = ['Deviation', 'CAPA', 'Change Control', 'Complaint', 'Risk', 'Audit', 'Quality Event'];
  roles = ['Administrator', 'Manager', 'QA', 'Author', 'Reviewer', 'Approver', 'Department Head'];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      module: ['', Validators.required],
      approval_type: ['Sequential', Validators.required],
      description: ['', Validators.required],
      is_active: [true, Validators.required],
      steps: this.fb.array([]),
    });
  }

  get steps(): FormArray {
    return this.form.get('steps') as FormArray;
  }

  stepGroup(i: number): FormGroup {
    return this.steps.at(i) as FormGroup;
  }

  addStep() {
    this.steps.push(this.fb.group({
      step_order: [this.steps.length + 1, Validators.required],
      step_name: ['', Validators.required],
      approver_role: ['', Validators.required],
      approver_name: ['', Validators.required],
      sla_days: [3, Validators.required],
      escalate_after_days: [null],
      is_mandatory: [true],
      notes: [''],
    }));
  }

  removeStep(i: number) {
    this.steps.removeAt(i);
    // Re-number
    this.steps.controls.forEach((c, idx) => c.get('step_order')?.setValue(idx + 1));
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`approval-chains/${this.id}`).subscribe((chain) => {
        this.form.patchValue({
          name: chain.name,
          module: chain.module,
          approval_type: chain.approval_type,
          description: chain.description,
          is_active: chain.is_active,
        });
        (chain.steps || []).forEach((s: any) => {
          this.steps.push(this.fb.group({
            step_order: [s.step_order, Validators.required],
            step_name: [s.step_name, Validators.required],
            approver_role: [s.approver_role || '', Validators.required],
            approver_name: [s.approver_name || '', Validators.required],
            sla_days: [s.sla_days ?? 3, Validators.required],
            escalate_after_days: [s.escalate_after_days || null],
            is_mandatory: [s.is_mandatory !== false],
            notes: [s.notes || ''],
          }));
        });
      });
    }
  }

  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const payload = this.form.getRawValue();
    const req = this.isEdit
      ? this.api.put(`approval-chains/${this.id}`, payload)
      : this.api.post('approval-chains', payload);
    req.subscribe({
      next: () => {
        this.snack.open(this.isEdit ? 'Updated' : 'Created', '', { duration: 2000 });
        this.router.navigate(['/qms/approval-chains']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }
}
