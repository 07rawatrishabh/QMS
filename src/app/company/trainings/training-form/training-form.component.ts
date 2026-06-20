import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-training-form',
  templateUrl: './training-form.component.html',
  styles: [`
    .tt-field-block { margin-bottom: 0; }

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

    /* Pill-style checkbox */
    .req-toggle-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 4px;
    }
    .req-toggle-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 8px 16px;
      border: 1.5px solid #dde1e6;
      border-radius: 999px;
      background: #f9fafb;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 500;
      color: #6b7280;
      transition: all 0.18s ease;
      user-select: none;
      font-family: inherit;
    }
    .req-toggle-pill:hover {
      border-color: #a78bfa;
      background: #f5f3ff;
      color: #5b21b6;
    }
    .req-toggle-pill.active {
      border-color: #7c3aed;
      background: #ede9fe;
      color: #5b21b6;
      font-weight: 600;
    }
    .req-pill-icon {
      font-size: 18px;
      color: #d1d5db;
      transition: color 0.18s ease;
    }
    .req-toggle-pill.active .req-pill-icon {
      color: #7c3aed;
    }
  `]
})
export class TrainingFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  isView = false;
  loading = false;
  courseList: any[] = [];
  private prefillCourseId: string | null = null;
  private pendingTraining: any = null;

  esign_status = 1;
  process_id: any;
  showESignModal = false;
  signData: any = null;
  roleId: any;

  singleDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  trainingTypeList = [
    { id: 'Classroom', itemName: 'Classroom' },
    { id: 'Online', itemName: 'Online' },
    { id: 'On-the-job', itemName: 'On-the-job' },
  ];

  departmentList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar,
    private departmentLookup: DepartmentLookupService
  ) {
    this.form = this.fb.group({
      course_id: [[], Validators.required],
      name: ['', Validators.required],
      description: [''],
      date: ['', Validators.required],
      policy_title: [''],
      trainer_name: [''],
      trainer_designation: [''],
      trainer_department: [[]],
      trainer_email: [''],
      training_type: [[]],
      duration_hours: [0],
      due_date: ['', Validators.required],
      effectiveness_required: [false],
    });
  }

  ngOnInit() {
    this.roleId = localStorage.getItem('role_id');
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.isView = this.route.snapshot.queryParamMap.get('view') === 'true';
    this.prefillCourseId = this.route.snapshot.queryParamMap.get('course_id');
    this.loadDepartments();
    this.loadCourses();
    if (this.isEdit) {
      this.api.get<any>(`trainings/${this.id}`).subscribe((p) => {
        this.pendingTraining = p;
        this.patchTraining(p);
        if (this.isView) {
          this.form.disable();
        }
      });
    }
  }

  loadDepartments() {
    this.departmentLookup.getDropdownOptions('name').subscribe((departments) => {
      this.departmentList = departments;
      if (this.pendingTraining) {
        this.patchTraining(this.pendingTraining);
      }
    });
  }

  loadCourses() {
    this.api.get<any>('courses', { pageSize: 1000 }).subscribe(res => {
      const courses = res.items ?? res ?? [];
      this.courseList = courses.map((c: any) => ({
        ...c,
        id: c.id,
        itemName: `[${c.course_code}] ${c.course_title}`
      }));
      if (this.pendingTraining) {
        this.patchTraining(this.pendingTraining);
      } else if (!this.isEdit && this.prefillCourseId) {
        this.selectCourseById(this.prefillCourseId, true);
      }
    });
  }

  onCourseSelect(item: any) {
    this.selectCourseById(item.id, true);
  }

  private patchTraining(p: any) {
    const course = p.course_id ? this.findCourseOption(p.course_id) : null;
    this.form.patchValue({
      ...p,
      date: p.date ? p.date.substring(0, 10) : '',
      due_date: p.due_date ? p.due_date.substring(0, 10) : '',
      course_id: course ? [course] : (p.course_id ? [{ id: p.course_id, itemName: `Course ${p.course_id}` }] : []),
      training_type: p.training_type ? [{ id: p.training_type, itemName: p.training_type }] : [],
      trainer_department: p.trainer_department ? [this.findDepartment(p.trainer_department)] : [],
    });
  }

  private selectCourseById(courseId: string | number, applyDefaults: boolean) {
    const course = this.findCourseOption(courseId);
    if (!course) return;

    this.form.patchValue({ course_id: [course] });
    if (!applyDefaults) return;

    const patch: any = {};
    if (!this.form.get('name')?.value) {
      patch.name = `${course.course_title || course.name || course.course_code} Training`;
    }
    if (!this.form.get('description')?.value && course.course_description) {
      patch.description = course.course_description;
    }
    if (course.training_type && !(this.form.get('training_type')?.value || []).length) {
      patch.training_type = [{ id: course.training_type, itemName: course.training_type }];
    }
    this.form.patchValue(patch);
  }

  private findCourseOption(courseId: string | number) {
    return this.courseList.find((course) =>
      String(course.id) === String(courseId) ||
      String(course.course_id) === String(courseId) ||
      String(course.course_code) === String(courseId)
    );
  }

  private findDepartment(value: any) {
    return this.departmentList.find(department => String(department.id) === String(value) || department.itemName === value)
      || { id: value, itemName: String(value) };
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

    const val = { ...this.form.value };
    const extractVal = (v: any) => Array.isArray(v) && v.length ? v[0].id : (v?.id ?? null);
    val.course_id = extractVal(val.course_id);
    val.training_type = extractVal(val.training_type);
    val.trainer_department = extractVal(val.trainer_department);

    if (this.roleId == '1' || this.roleId == '2') {
      val.esign_status = 2;
    } else {
      val.esign_status = 1;
    }

    const req = this.isEdit
      ? this.api.put(`trainings/${this.id}`, val)
      : this.api.post('trainings', val);

    req.subscribe({
      next: (res: any) => {
        if (res?.process_id && val.esign_status !== 2) {
          this.process_id = res.process_id;
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.TRAININGS,
            process_id: res.process_id,
          };
          this.showESignModal = true;
        } else {
          this.snack.open(this.isEdit ? 'Updated successfully' : 'Created successfully', '', { duration: 2000 });
          this.router.navigate(['/qms/trainings']);
        }
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  onModalClosed(isSuccess: boolean): void {
    this.showESignModal = false;
    this.router.navigate(['/qms/trainings']);
  }
}
