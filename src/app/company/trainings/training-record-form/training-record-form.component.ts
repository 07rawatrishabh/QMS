import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-training-record-form',
  templateUrl: './training-record-form.component.html',
  styles: [`
    .tt-field-block { margin-bottom: 0; }
  `]
})
export class TrainingRecordFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  isView = false;
  loading = false;
  users: any[] = [];
  roles: any[] = [];
  trainings: any[] = [];
  private prefillTrainingId: string | null = null;
  private pendingRecord: any = null;

  esign_status = 1;
  process_id: any;
  showESignModal = false;
  signData: any = null;
  roleId: any;
  
  typeList = [
    { id: 'OJT', itemName: 'OJT' },
    { id: 'Classroom', itemName: 'Classroom' },
    { id: 'CBT', itemName: 'CBT' },
    { id: 'Refresher', itemName: 'Refresher' }
  ];

  statusList = [
    { id: 'Assigned', itemName: 'Assigned' },
    { id: 'In Progress', itemName: 'In Progress' },
    { id: 'Completed', itemName: 'Completed' },
    { id: 'Overdue', itemName: 'Overdue' }
  ];

  resultList = [
    { id: 'Pass', itemName: 'Pass' },
    { id: 'Fail', itemName: 'Fail' },
    { id: 'N/A', itemName: 'N/A' }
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
      employee: [null, Validators.required],
      employee_id_display: [{ value: '', disabled: true }],
      department_display: [{ value: '', disabled: true }],
      designation_display: [{ value: '', disabled: true }],
      
      training: [null, Validators.required],
      training_id_display: [{ value: '', disabled: true }],
      training_type: [null],
      trainer_name: [''],
      date_from: [null],
      date_to: [null],
      
      status: [null],
      due_date: [null],
      completion_date: [null],
      score: [null],
      result: [null]
    });

    // Listen for status changes
    this.form.get('status')?.valueChanges.subscribe(val => {
      this.handleStatusChange(val);
    });
  }

  handleStatusChange(val: any) {
    const status = val && val.length > 0 ? val[0].id : null;
    if (status === 'Completed') {
      this.form.get('completion_date')?.enable();
      this.form.get('score')?.enable();
      this.form.get('result')?.enable();
    } else {
      this.form.get('completion_date')?.disable();
      this.form.get('score')?.disable();
      this.form.get('result')?.disable();
      this.form.get('completion_date')?.patchValue(null);
      this.form.get('score')?.patchValue(null);
      this.form.get('result')?.patchValue(null);
    }
  }

  ngOnInit() {
    this.roleId = localStorage.getItem('role_id');
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.isView = this.route.snapshot.queryParamMap.get('view') === 'true';
    this.prefillTrainingId = this.route.snapshot.queryParamMap.get('training_id');
    this.loadRoles();
    this.loadUsers();
    this.loadTrainings();
    this.handleStatusChange(null);
    
    if (this.isEdit) {
      this.api.get<any>(`training-records/${this.id}`).subscribe(res => {
        this.pendingRecord = res;
        this.patchForm(res);
        if (this.isView) {
          this.form.disable();
        }
      });
    }
  }

  loadUsers() {
    this.api.getFromRoot<any>('company/businessuser/esign').subscribe({
      next: (res) => {
        const userList = this.extractUsers(res);
        this.users = userList.map((user: any) => this.mapBusinessUser(user));
        this.refreshSelectedUserRole();
      },
      error: () => {
        this.users = [];
        this.snack.open('Unable to load employees', '', { duration: 3000 });
      }
    });
  }

  loadRoles() {
    this.api.getFromRoot<any>('company/common/company-roles').subscribe({
      next: (res) => {
        const roleList = this.extractRoles(res);
        this.roles = roleList.map((role: any) => this.mapRole(role));
        this.refreshSelectedUserRole();
      },
      error: () => {
        this.roles = [];
      }
    });
  }

  loadTrainings() {
    this.api.get<any>('trainings?pageSize=1000').subscribe(res => {
      const trainings = res.items || res;
      this.trainings = trainings.map((training: any) => {
        const course = training.course || {};
        const courseTitle = course.course_title || training.course_name || training.name;
        const courseCode = course.course_code || course.course_id || training.course_code || '';
        return {
          ...training,
          source: 'training',
          course_id: training.course_id || course.id || null,
          course_name: courseTitle,
          course_code: courseCode,
          name: `[${training.training_id}] ${training.name || courseTitle}`
        };
      });
      if (this.pendingRecord) {
        this.patchForm(this.pendingRecord);
      } else if (!this.isEdit && this.prefillTrainingId) {
        this.selectTrainingById(this.prefillTrainingId);
      }
    });
  }

  onUserSelect(item: any) {
    const user = this.users.find(u => u.id === item.id);
    if (user) {
      this.form.patchValue({
        employee_id_display: user.employee_code,
        department_display: user.department_name,
        designation_display: this.getRoleName(user.role_id, user.company_role?.name || user.job_title)
      });
    }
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

  private extractRoles(response: any): any[] {
    if (Array.isArray(response?.body?.data)) {
      return response.body.data;
    }
    if (Array.isArray(response?.data)) {
      return response.data;
    }
    if (Array.isArray(response?.items)) {
      return response.items;
    }
    return Array.isArray(response) ? response : [];
  }

  private mapRole(role: any) {
    return {
      ...role,
      itemName: role.name,
      displayName: `${role.id} - ${role.name}`
    };
  }

  private mapBusinessUser(user: any) {
    const employeeCode = user.employee_code || user.random_id || '';
    const departmentName =
      user.department_name ||
      user.location?.unique_name ||
      user.locations?.unique_name ||
      '';
    const designation =
      user.company_role?.name ||
      this.getRoleName(user.role_id) ||
      user.job_title ||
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
      role_name: designation,
      job_title: designation,
      fullName: `${employeeName}${codeSuffix}`
    };
  }

  onTrainingSelect(item: any) {
    this.selectTrainingById(item.id);
  }

  private selectTrainingById(trainingId: string | number) {
    const training = this.findTraining(trainingId);
    if (!training) return;
    this.form.patchValue({
      training: [training],
      training_id_display: training.training_id || training.course_code || '',
      training_type: training.training_type ? [{ id: training.training_type, itemName: training.training_type }] : null,
      trainer_name: training.trainer_name || '',
      date_from: this.toDateInput(training.date),
      due_date: training.due_date || null
    });
  }

  private findTraining(trainingId: string | number) {
    return this.trainings.find(training =>
      String(training.id) === String(trainingId) ||
      String(training.training_id) === String(trainingId)
    );
  }

  private toDateInput(value: any) {
    return value ? String(value).substring(0, 10) : null;
  }

  patchForm(data: any) {
    const user = this.users.find(u => u.id === data.user_id) || {
      id: data.user_id,
      fullName: data.user_name,
      employee_code: data.employee_code,
      department_name: data.department_name,
      job_title: data.designation,
      role_id: data.role_id
    };
    const training = this.findTraining(data.training_id) || {
      id: data.training_id || data.course_id,
      source: data.training_id ? 'training' : 'course',
      name: data.training?.name || data.course_name,
      training_id: data.training?.training_id || data.course_code,
      course_id: data.course_id,
      course_name: data.course_name,
      course_code: data.course_code,
      training_type: data.training_type,
      trainer_name: data.trainer_name,
      date: data.start_date,
      due_date: data.due_date
    };

    this.form.patchValue({
      employee: data.user_id ? [user] : null,
      employee_id_display: data.employee_code || '',
      department_display: data.department_name || '',
      designation_display: this.getRoleName(data.role_id || user.role_id, data.designation || user.role_name || user.job_title || ''),
      training: data.training_id || data.course_id ? [training] : null,
      training_id_display: data.training?.training_id || data.course_code || '',
      training_type: data.training_type ? [{ id: data.training_type, itemName: data.training_type }] : null,
      trainer_name: data.trainer_name || '',
      date_from: data.start_date || null,
      date_to: data.end_date || null,
      status: data.status ? [{ id: data.status, itemName: data.status }] : null,
      due_date: data.due_date || null,
      completion_date: data.completion_date || null,
      score: data.score,
      result: data.result || null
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
    const training = rawVal.training[0];
    const courseId = training.course_id || training.course?.id || null;
    if (!courseId) {
      this.snack.open('Selected training is not linked to a course', '', { duration: 3000 });
      this.loading = false;
      return;
    }

    const payload: any = {
      user_id: employee.id,
      user_name: (employee.fullName || employee.name || '').replace(/\s*\([^)]*\)\s*$/, ''),
      employee_code: rawVal.employee_id_display || employee.employee_code || employee.random_id || '',
      department_name: rawVal.department_display || employee.department_name || '',
      designation: rawVal.designation_display || employee.job_title || '',
      role_id: employee.role_id || null,
      training_id: training.source === 'training' ? training.id : null,
      course_id: courseId,
      course_name: training.course_name || training.course?.course_title || training.name || '',
      course_code: training.course_code || training.course?.course_code || rawVal.training_id_display || '',
      training_type: rawVal.training_type ? rawVal.training_type[0].id : null,
      trainer_name: rawVal.trainer_name,
      start_date: rawVal.date_from,
      end_date: rawVal.date_to,
      status: rawVal.status ? rawVal.status[0].id : 'Assigned',
      due_date: rawVal.due_date,
      completion_date: rawVal.completion_date,
      score: rawVal.score,
      result: rawVal.result
    };

    if (this.roleId == '1' || this.roleId == '2') {
      payload.esign_status = 2;
    } else {
      payload.esign_status = 1;
    }

    const req = this.isEdit
      ? this.api.put(`training-records/${this.id}`, payload)
      : this.api.post('training-records', payload);

    req.subscribe({
      next: (res: any) => {
        if (res?.process_id && payload.esign_status !== 2) {
          this.process_id = res.process_id;
          this.signData = {
            feature_id: GLOBAL_CONSTANT.FEATURES.TRAINING_RECORDS,
            process_id: res.process_id,
          };
          this.showESignModal = true;
        } else {
          this.snack.open(this.isEdit ? 'Updated successfully' : 'Created successfully', '', { duration: 2000 });
          this.router.navigate(['/qms/training-records']);
        }
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  private refreshSelectedUserRole() {
    const current = this.form.get('employee')?.value?.[0];
    if (!current) return;
    const user = this.users.find(u => String(u.id) === String(current.id)) || current;
    this.form.patchValue({
      designation_display: this.getRoleName(user.role_id, user.company_role?.name || user.job_title || '')
    });
  }

  private getRoleName(roleId: any, fallback = ''): string {
    if (roleId === null || roleId === undefined || roleId === '') {
      return fallback || '';
    }
    const role = this.roles.find(r => String(r.id) === String(roleId));
    return role?.name || fallback || '';
  }

  onModalClosed(isSuccess: boolean): void {
    this.showESignModal = false;
    this.router.navigate(['/qms/training-records']);
  }
}
