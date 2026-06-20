import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-assessment-form',
  templateUrl: './assessment-form.component.html'
})
export class AssessmentFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  isView = false;
  loading = false;
  users: any[] = [];
  trainingRecords: any[] = [];
  private prefillRecordId: string | null = null;
  private pendingAssessment: any = null;

  esign_status = 1;
  process_id: any;
  showESignModal = false;
  signData: any = null;
  roleId: any;
  
  assessmentTypes = [
    { id: 'MCQ', itemName: 'MCQ' },
    { id: 'Viva', itemName: 'Viva' },
    { id: 'Practical', itemName: 'Practical' },
    { id: 'Observation', itemName: 'Observation' }
  ];

  evaluationMethods = [
    { id: 'Written', itemName: 'Written' },
    { id: 'Oral', itemName: 'Oral' },
    { id: 'Practical', itemName: 'Practical' },
    { id: 'System Test', itemName: 'System Test' }
  ];

  workflowStatus = [
    { id: 'Draft', itemName: 'Draft' },
    { id: 'Approved', itemName: 'Approved' },
    { id: 'Rejected', itemName: 'Rejected' }
  ];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  userDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'fullName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  courseDropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      // Block 1: Basic Information
      employee: [null, Validators.required],
      employee_id_display: [{ value: '', disabled: true }],
      training: [null, Validators.required],
      training_id_display: [{ value: '', disabled: true }],
      course_display: [{ value: '', disabled: true }],
      department_display: [{ value: '', disabled: true }],
      assessment_type: [null, Validators.required],
      assessment_date: [new Date().toISOString().split('T')[0], Validators.required],

      // Block 2: Assessment Details
      total_marks: [100, [Validators.required, Validators.min(1)]],
      passing_marks: [70, [Validators.required, Validators.min(1)]],
      marks_obtained: [null, [Validators.required, Validators.min(0)]],
      result_display: [{ value: '', disabled: true }],
      attempt_no: [1, [Validators.required, Validators.min(1)]],
      duration_mins: [null],

      // Block 3: Evaluation Method
      evaluation_method: [null],
      assessor: [null, Validators.required],
      assessor_designation_display: [{ value: '', disabled: true }],
      location: [''],
      remarks: [''],

      // Block 4: Effectiveness Check
      is_effective: ['No'],
      retraining_required: [false],
      next_training_date: [null],
      observation_notes: [''],
      deviation_found: ['No'],
      deviation_id: [''],
      failure_reason: [''], // Conditional for Fail

      // Block 6: Approval Workflow
      assessed_by: [null],
      reviewed_by: [null],
      approved_by: [null],
      status: [[this.workflowStatus[0]]],
      approval_date: [null]
    });
  }

  ngOnInit() {
    this.roleId = localStorage.getItem('role_id');
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.isView = this.route.snapshot.queryParamMap.get('view') === 'true';
    this.prefillRecordId = this.route.snapshot.queryParamMap.get('record_id');
    this.loadUsers();
    this.loadTrainingRecords();

    this.setupLogic();

    if (this.isEdit) {
      this.loadData();
      if (this.isView) {
        this.form.disable();
      }
    }
  }

  setupLogic() {
    // Result Calculation
    this.form.get('marks_obtained')?.valueChanges.subscribe(() => this.calculateResult());
    this.form.get('passing_marks')?.valueChanges.subscribe(() => this.calculateResult());

    // Employee Auto-fill
    this.form.get('employee')?.valueChanges.subscribe(val => {
      const user = val && val.length > 0 ? this.users.find(u => u.id === val[0].id) : null;
      if (user) {
        this.form.patchValue({
          employee_id_display: user.employee_code,
          department_display: user.department_name
        });
      }
    });

    // Training Auto-fill
    this.form.get('training')?.valueChanges.subscribe(val => {
      const record = val && val.length > 0 ? this.findTrainingRecord(val[0].id) : null;
      if (record) {
        this.applyTrainingRecord(record);
      }
    });

    // Assessor Auto-fill
    this.form.get('assessor')?.valueChanges.subscribe(val => {
      const user = val && val.length > 0 ? this.users.find(u => u.id === val[0].id) : null;
      if (user) {
        this.form.patchValue({
          assessor_designation_display: user.job_title
        });
      }
    });
  }

  calculateResult() {
    const obtained = this.form.get('marks_obtained')?.value;
    const passing = this.form.get('passing_marks')?.value;
    
    if (obtained !== null && passing !== null) {
      const result = obtained >= passing ? 'PASS' : 'FAIL';
      this.form.get('result_display')?.setValue(result);
      
      // Auto-set effectiveness based on result
      this.form.get('is_effective')?.setValue(result === 'PASS' ? 'Yes' : 'No');
      if (result === 'FAIL') {
        this.form.get('retraining_required')?.setValue(true);
      }
    }
  }

  loadUsers() {
    this.api.getFromRoot<any>('company/businessuser/esign').subscribe({
      next: (res) => {
        const userList = this.extractUsers(res);
        this.users = userList.map((user: any) => this.mapBusinessUser(user));
      },
      error: () => {
        this.users = [];
        this.snack.open('Unable to load employees', '', { duration: 3000 });
      }
    });
  }

  loadTrainingRecords() {
    this.api.get<any>('training-records?pageSize=1000').subscribe(res => {
      const records = res.items || res;
      this.trainingRecords = records.map((record: any) => {
        const training = record.training || {};
        const course = record.course || {};
        const courseName = record.course_name || course.course_title || training.name || '';
        const trainingCode = training.training_id || record.training_code || record.course_code || '';
        return {
          ...record,
          source: 'record',
          training_code: trainingCode,
          course_id: record.course_id || course.id || training.course_id || null,
          course_name: courseName,
          name: `${record.record_id || 'Record'} - ${record.user_name || 'Employee'} - ${courseName || training.name || 'Training'}`
        };
      });
      if (this.pendingAssessment) {
        this.patchForm(this.pendingAssessment);
      } else if (!this.isEdit && this.prefillRecordId) {
        const record = this.findTrainingRecord(this.prefillRecordId);
        if (record) {
          this.form.patchValue({ training: [record] });
          this.applyTrainingRecord(record);
        }
      }
    });
  }

  loadData() {
    this.api.get<any>(`assessments/${this.id}`).subscribe(res => {
      this.pendingAssessment = res;
      this.patchForm(res);
    });
  }

  private extractUsers(response: any): any[] {
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    if (Array.isArray(response?.body?.data)) {
      return response.body.data;
    }
    if (Array.isArray(response?.items)) {
      return response.items;
    }
    return Array.isArray(response) ? response : [];
  }

  private findTrainingRecord(recordId: string | number) {
    return this.trainingRecords.find(record =>
      String(record.id) === String(recordId) ||
      String(record.record_id) === String(recordId)
    );
  }

  private applyTrainingRecord(record: any) {
    const employee = this.users.find(u => u.id === record.user_id) || {
      id: record.user_id,
      fullName: record.user_name,
      employee_code: record.employee_code,
      department_name: record.department_name
    };
    this.form.patchValue({
      employee: record.user_id ? [employee] : null,
      employee_id_display: record.employee_code || '',
      department_display: record.department_name || '',
      training_id_display: record.training_code || record.course_code || '',
      course_display: record.course_name || record.training?.name || '',
      marks_obtained: record.score || null
    });
    if (record.result) {
      this.form.get('result_display')?.setValue(String(record.result).toUpperCase());
    }
  }

  private mapBusinessUser(user: any) {
    const employeeCode = user.employee_code || user.random_id || '';
    const departmentName =
      user.department_name ||
      user.location?.unique_name ||
      user.locations?.unique_name ||
      '';
    const designation =
      user.job_title ||
      user.company_role?.name ||
      user.role?.name ||
      '';
    const employeeName =
      user.name ||
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      user.email ||
      'Unknown User';
    const codeSuffix = employeeCode ? ` (${employeeCode})` : '';

    return {
      ...user,
      employee_code: employeeCode,
      department_name: departmentName,
      job_title: designation,
      fullName: `${employeeName}${codeSuffix}`
    };
  }

  private patchForm(data: any) {
    const employee = this.users.find(u => u.id === data.user_id) || {
      id: data.user_id,
      fullName: data.employee_name,
      employee_code: data.employee_code,
      department_name: data.department_name
    };
    const assessor = this.users.find(u => u.id === data.assessor_id) || {
      id: data.assessor_id,
      fullName: data.assessor_name,
      job_title: data.assessor_designation
    };
    const record = this.findTrainingRecord(data.training_record_id) || {
      id: data.training_record_id || data.course_id,
      source: data.training_record_id ? 'record' : 'course',
      name: data.training_title,
      record_id: data.training_record?.record_id,
      training_id: data.training_id,
      training_code: data.training?.training_id || data.training_code,
      course_id: data.course_id,
      course_name: data.training_title,
      course_code: data.training_code,
      user_id: data.user_id,
      user_name: data.employee_name,
      employee_code: data.employee_code,
      department_name: data.department_name
    };

    this.form.patchValue({
      employee: data.user_id ? [employee] : null,
      employee_id_display: data.employee_code || '',
      training: data.training_record_id || data.course_id ? [record] : null,
      training_id_display: data.training?.training_id || data.training_code || '',
      course_display: data.training_title || '',
      department_display: data.department_name || '',
      assessment_type: data.assessment_type ? [{ id: data.assessment_type, itemName: data.assessment_type }] : null,
      assessment_date: data.assessment_date,
      total_marks: data.total_marks,
      passing_marks: data.passing_marks,
      marks_obtained: data.marks_obtained,
      result_display: data.result || '',
      attempt_no: data.attempt_no,
      duration_mins: data.duration_mins,
      evaluation_method: data.evaluation_method ? [{ id: data.evaluation_method, itemName: data.evaluation_method }] : null,
      assessor: data.assessor_id ? [assessor] : null,
      assessor_designation_display: data.assessor_designation || '',
      location: data.location || '',
      remarks: data.remarks || '',
      is_effective: data.is_effective ? 'Yes' : 'No',
      retraining_required: data.retraining_required || false,
      next_training_date: data.next_training_date || null,
      observation_notes: data.observation_notes || '',
      deviation_found: data.deviation_found ? 'Yes' : 'No',
      deviation_id: data.deviation_id || '',
      failure_reason: data.failure_reason || '',
      assessed_by: data.assessed_by || null,
      reviewed_by: data.reviewed_by || null,
      approved_by: data.approved_by || null,
      status: data.status ? [{ id: data.status, itemName: data.status }] : [this.workflowStatus[0]],
      approval_date: data.approval_date || null
    });
  }

  submit() {
    if (this.form.invalid) {
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const rawVal = this.form.getRawValue();
    const employee = rawVal.employee[0];
    const record = rawVal.training[0];
    const assessor = rawVal.assessor[0];
    
    const payload: any = {
      ...rawVal,
      employee: undefined,
      training: undefined,
      assessor: undefined,
      user_id: employee.id,
      employee_name: (employee.fullName || employee.name || '').replace(/\s*\([^)]*\)\s*$/, ''),
      employee_code: rawVal.employee_id_display || employee.employee_code || employee.random_id || '',
      department_name: rawVal.department_display || employee.department_name || '',
      training_record_id: record.source === 'record' ? record.id : null,
      training_id: record.training_id || record.training?.id || null,
      course_id: record.course_id || record.course?.id || null,
      training_title: rawVal.course_display || record.training?.name || record.course_name || record.name || '',
      training_code: rawVal.training_id_display || record.training_code || record.course_code || '',
      assessment_type: rawVal.assessment_type[0].id,
      evaluation_method: rawVal.evaluation_method ? rawVal.evaluation_method[0].id : null,
      assessor_id: assessor.id,
      assessor_name: (assessor.fullName || assessor.name || '').replace(/\s*\([^)]*\)\s*$/, ''),
      assessor_designation: rawVal.assessor_designation_display || assessor.job_title || '',
      status: rawVal.status && rawVal.status.length ? rawVal.status[0].id : 'Draft',
      result: rawVal.result_display
    };

    if (this.roleId == '1' || this.roleId == '2') {
      payload.esign_status = 2;
    } else {
      payload.esign_status = 1;
    }

    const req = this.isEdit 
      ? this.api.put(`assessments/${this.id}`, payload)
      : this.api.post('assessments', payload);

    req.subscribe({
      next: (res: any) => {
        if (res?.process_id && payload.esign_status !== 2) {
          this.process_id = res.process_id;
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.ASSESSMENTS_EVALUATIONS,
            process_id: res.process_id,
          };
          this.showESignModal = true;
        } else {
          this.snack.open(this.isEdit ? 'Updated successfully' : 'Created successfully', '', { duration: 2000 });
          this.router.navigate(['/qms/assessments']);
        }
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving assessment', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onModalClosed(isSuccess: boolean): void {
    this.showESignModal = false;
    this.router.navigate(['/qms/assessments']);
  }
}
