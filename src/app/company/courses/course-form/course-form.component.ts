import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';

import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-course-form',
  styles: [`
    :host .tt-control,
    :host .tt-select {
      height: 38px !important;
      padding: 0 12px !important;
      font-size: 13px !important;
    }
    :host ::ng-deep .tt-multiselect .multiselect-dropdown .dropdown-btn {
      height: 38px !important;
      padding: 0 12px !important;
      border: 1px solid #dde1e6 !important;
      border-radius: 6px !important;
      background: #f9fafb !important;
      color: #212529 !important;
      font-size: 13px !important;
      line-height: 38px !important;
      display: flex !important;
      align-items: center !important;
      box-shadow: none !important;
    }
    :host ::ng-deep .tt-multiselect.is-invalid .multiselect-dropdown .dropdown-btn {
      border-color: #ef4d22 !important;
    }
    :host ::ng-deep .tt-multiselect .multiselect-dropdown .dropdown-btn .selected-item {
      margin-top: 0 !important;
      background: transparent !important;
      border: none !important;
      color: inherit !important;
      padding: 0 !important;
      max-width: 100% !important;
    }
    :host ::ng-deep .tt-multiselect .multiselect-dropdown .dropdown-btn > span:not(.dropdown-multiselect__caret) {
      flex: 1;
      display: flex;
      align-items: center;
      overflow: hidden;
    }
  `],
  template: `

<div class="page-container">
  <div class="tt-page-band">
    <div class="tt-main-container">
      <div class="tt-page-row">
        <div class="col">
          <h2 class="tt-page-title">{{ isEdit ? 'Update Course' : 'Add New Course' }}</h2>
        </div>
        <div class="col-auto">
          <a routerLink="/qms/courses" class="tt-btn tt-btn-gradient">
            <i class="material-icons">arrow_back</i>
            <span>Back</span>
          </a>
        </div>
      </div>
    </div>
  </div>

  <div class="tt-card">
    <div class="tt-card-body">
      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="tt-form-grid">

          <div class="tt-col-12">
            <div class="tt-form-section">1. General Information</div>
          </div>

          <div class="tt-field-block tt-col-4" [ngClass]="{ 'tt-field-invalid': isFieldInvalid('course_code') }">
            <label class="tt-label">Course Code <span class="tt-req">*</span></label>
            <input class="tt-control" placeholder="e.g. QMS-TR-001" formControlName="course_code">
            @if (isFieldInvalid('course_code')) {
              <div class="tt-error-message">Course Code is required</div>
            }
          </div>

          <div class="tt-field-block tt-col-8" [ngClass]="{ 'tt-field-invalid': isFieldInvalid('course_title') }">
            <label class="tt-label">Course Title <span class="tt-req">*</span></label>
            <input class="tt-control" placeholder="Enter full course name" formControlName="course_title">
            @if (isFieldInvalid('course_title')) {
              <div class="tt-error-message">Course Title is required</div>
            }
          </div>

          <div class="tt-field-block tt-col-12">
            <label class="tt-label">Description</label>
            <textarea class="tt-textarea" rows="3" placeholder="Brief overview of course objectives" formControlName="course_description"></textarea>
          </div>

          <div class="tt-field-block tt-col-4">
            <label class="tt-label">Category</label>
            <app-ng-multiselect-dropdown
              [placeholder]="'-- Select Category --'"
              [settings]="dropdownSettings"
              [data]="categoryList"
              formControlName="course_category"
              class="singleselect tt-multiselect">
            </app-ng-multiselect-dropdown>
          </div>

          <div class="tt-field-block tt-col-4">
            <label class="tt-label">Department</label>
            <app-ng-multiselect-dropdown
              [placeholder]="'-- Select Department --'"
              [settings]="dropdownSettings"
              [data]="departmentList"
              formControlName="department_id"
              class="singleselect tt-multiselect">
            </app-ng-multiselect-dropdown>
          </div>

          <div class="tt-field-block tt-col-4">
            <label class="tt-label">Training Type</label>
            <app-ng-multiselect-dropdown
              [placeholder]="'-- Select Training Type --'"
              [settings]="dropdownSettings"
              [data]="trainingTypeList"
              formControlName="training_type"
              class="singleselect tt-multiselect">
            </app-ng-multiselect-dropdown>
          </div>

          <div class="tt-col-12 mt-3">
            <div class="tt-form-section">2. Compliance & Version Control</div>
          </div>

          <div class="tt-field-block tt-col-3">
            <label class="tt-label">Effective Date</label>
            <input type="date" class="tt-control" formControlName="effective_date">
          </div>

          <div class="tt-field-block tt-col-3">
            <label class="tt-label">Status</label>
            <app-ng-multiselect-dropdown
              [placeholder]="'-- Select Status --'"
              [settings]="dropdownSettings"
              [data]="statusList"
              formControlName="status"
              class="singleselect tt-multiselect">
            </app-ng-multiselect-dropdown>
          </div>

          <div class="tt-field-block tt-col-3">
            <label class="tt-label">Version</label>
            <input class="tt-control" formControlName="version">
          </div>

          <div class="tt-field-block tt-col-3">
            <label class="tt-label">Validity (Days)</label>
            <input type="number" class="tt-control" formControlName="validity_period">
          </div>

          <div class="tt-col-12">
            <div class="tt-actions">
              <a class="tt-btn tt-btn-secondary" routerLink="/qms/courses">Cancel</a>
              <button class="tt-btn tt-btn-gradient" type="submit" [disabled]="loading">
                {{ isEdit ? 'Save' : 'Submit' }}
              </button>
            </div>
          </div>

        </div>
      </form>
    </div>
  </div>
</div>

<!-- E-Sign Popup -->
<app-e-sign [signData]="signData" (closed)="onModalClosed($event)" *ngIf="signData"></app-e-sign>
  `
})
export class CourseFormComponent implements OnInit {
  form: FormGroup;
  isEdit = false;
  id: number | null = null;
  loading = false;
  submitted = false;
  
  // E-Sign
  signData: any = null;
  processId: string | null = null;
  roleId: number = parseInt(localStorage.getItem('roleId') || '0');

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  departmentList: any[] = [];
  private pendingCourse: any = null;

  categoryList = [
    { id: 'Quality Assurance', itemName: 'Quality Assurance' },
    { id: 'Production', itemName: 'Production' },
    { id: 'Safety', itemName: 'Safety' },
    { id: 'Compliance', itemName: 'Compliance' },
    { id: 'Onboarding', itemName: 'Onboarding' },
  ];

  trainingTypeList = [
    { id: 'Instructor', itemName: 'Instructor' },
    { id: 'Self', itemName: 'Self' },
    { id: 'Assessment', itemName: 'Assessment' },
  ];

  statusList = [
    { id: 'Draft', itemName: 'Draft' },
    { id: 'Under Review', itemName: 'Under Review' },
    { id: 'Approved', itemName: 'Approved' },
    { id: 'Obsolete', itemName: 'Obsolete' },
  ];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private departmentLookup: DepartmentLookupService,
    private router: Router,
    private route: ActivatedRoute,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      course_code: ['', [Validators.required, Validators.maxLength(50)]],
      course_title: ['', [Validators.required, Validators.maxLength(255)]],
      course_description: [''],
      course_category: [[]],
      department_id: [[]],
      is_mandatory: [false],
      validity_period: [null],
      retraining_required: [false],
      training_type: [[]],
      regulatory_reference: [''],
      version: ['1.0'],
      revision_no: [0],
      effective_date: [new Date().toISOString().split('T')[0]],
      status: [[], Validators.required]
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.params['id'];
    this.loadDepartments();
    if (this.id) {
      this.isEdit = true;
      this.loadCourse();
    }
  }

  loadDepartments() {
    this.departmentLookup.getDropdownOptions('id').subscribe((departments) => {
      this.departmentList = departments;
      if (this.pendingCourse) {
        this.patchCourse(this.pendingCourse);
      }
    });
  }

  loadCourse() {
    this.api.get<any>(`courses/${this.id}`).subscribe(res => {
      this.pendingCourse = res;
      this.patchCourse(res);
    });
  }

  private patchCourse(res: any) {
    const data = { ...res };
    if (data.effective_date) data.effective_date = data.effective_date.split('T')[0];
    this.form.patchValue({
      ...data,
      course_category: data.course_category ? [{ id: data.course_category, itemName: data.course_category }] : [],
      department_id: data.department_id ? [this.findDepartment(data.department_id)] : [],
      training_type: data.training_type ? [{ id: data.training_type, itemName: data.training_type }] : [],
      status: data.status ? [{ id: data.status, itemName: data.status }] : [],
    });
  }

  private findDepartment(value: any) {
    return this.departmentList.find(d => String(d.id) === String(value) || d.itemName === value)
      || { id: value, itemName: String(value) };
  }

  private extractVal(val: any): string | null {
    if (Array.isArray(val) && val.length > 0) return val[0].id;
    if (val && val.id) return val.id;
    return null;
  }

  isFieldInvalid(name: string) {
    const field = this.form.get(name);
    return !!(this.submitted && field && field.invalid);
  }

  onSubmit() {
    this.submitted = true;
    if (this.form.invalid) {
      this.snack.open('Please fill all required fields correctly', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const raw = this.form.value;
    const payload = {
      ...raw,
      course_category: this.extractVal(raw.course_category),
      department_id: this.extractVal(raw.department_id),
      training_type: this.extractVal(raw.training_type),
      status: this.extractVal(raw.status),
      esign_status: 1
    };

    const request = this.isEdit
      ? this.api.put(`courses/${this.id}`, payload)
      : this.api.post('courses', payload);

    request.subscribe({
      next: (response: any) => {
        this.loading = false;
        this.snack.open(`Course ${this.isEdit ? 'updated' : 'created'} successfully`, '', { duration: 2000 });
        
        this.processId = response.process_id || null;
        if (this.processId && ![1, 2].includes(this.roleId)) {
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.COURSE_MASTER,
            process_id: this.processId,
          };
        } else {
          this.router.navigate(['/qms/courses']);
        }
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving course', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onModalClosed(event: any): void {
    this.signData = null;
    this.router.navigate(['/qms/courses']);
  }
}
