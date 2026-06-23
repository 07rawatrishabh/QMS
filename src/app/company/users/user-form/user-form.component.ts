import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../../../service/api.service';
import { Department, Location, Role } from '../../../models';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
})
export class UserFormComponent implements OnInit {
  form: FormGroup;
  roles: Role[] = [];
  departments: Department[] = [];
  locations: Location[] = [];
  id: string | null = null;
  isEdit = false;
  loading = false;

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      // Required core
      email: ['', [Validators.required, Validators.email]],
      username: ['', Validators.required],
      employee_code: ['', Validators.required],
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      job_title: ['', Validators.required],
      phone: ['', Validators.required],
      department_id: [null, Validators.required],
      password: [''],
      new_password: [''],
      role_names: ['', Validators.required],
      is_active: [true],

      // Extended (all optional)
      mobile_no: [''],
      random_id: [''],
      address: [''],
      city_id: [null],
      state_id: [null],
      country_id: [null],
      pin_code: [null],
      location_id: [null, Validators.required],
      zone_id: [null],
      region_id: [null],
      territory_id: [null],
      profile_picture: [''],
      time_zone: [''],
      is_email_verified: [false],
      is_approved: [false],
      is_blocked: [false],
      pending_esign: [false],
      esign_status: [1],
      parent_role_id: [null],
      parent_user_id: [null],
      points: [0],
      available_points: [0],
      blocked_points: [0],
      utilize_points: [0],
      bonus_points: [0],
      password_expire_on: [null],
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    if (!this.isEdit) {
      this.form.get('password')?.addValidators(Validators.required);
      this.form.get('password')?.updateValueAndValidity();
    }

    this.api.get<any>('roles').subscribe((res) => (this.roles = res.items ?? res));
    this.api.get<any>('departments', { pageSize: 1000 }).subscribe((res) => (this.departments = res.items ?? res));
    this.api.get<any>('locations', { pageSize: 1000 }).subscribe({
      next: (res) => (this.locations = res.items ?? res),
      error: () => (this.locations = []),
    });

    if (this.isEdit) {
      this.api.get<any>(`users/${this.id}`).subscribe((user) => {
        this.form.patchValue({
          ...user,
          role_names: user.roles?.[0] || '',
          new_password: '',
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

    const raw = this.form.getRawValue();
    const basePayload: any = {
      email: raw.email,
      username: raw.username,
      employee_code: raw.employee_code,
      first_name: raw.first_name,
      last_name: raw.last_name,
      job_title: raw.job_title,
      phone: raw.phone,
      department_id: raw.department_id,
      role_names: raw.role_names ? [raw.role_names] : [],
      is_active: raw.is_active,

      // Extended
      mobile_no: raw.mobile_no,
      random_id: raw.random_id,
      address: raw.address,
      city_id: raw.city_id,
      state_id: raw.state_id,
      country_id: raw.country_id,
      pin_code: raw.pin_code,
      location_id: raw.location_id,
      zone_id: raw.zone_id,
      region_id: raw.region_id,
      territory_id: raw.territory_id,
      profile_picture: raw.profile_picture,
      time_zone: raw.time_zone,
      is_email_verified: raw.is_email_verified,
      is_approved: raw.is_approved,
      is_blocked: raw.is_blocked,
      pending_esign: raw.pending_esign,
      esign_status: raw.esign_status,
      parent_role_id: raw.parent_role_id,
      parent_user_id: raw.parent_user_id,
      points: raw.points,
      available_points: raw.available_points,
      blocked_points: raw.blocked_points,
      utilize_points: raw.utilize_points,
      bonus_points: raw.bonus_points,
      password_expire_on: raw.password_expire_on,
    };

    const request$ = this.isEdit
      ? this.api.put(`users/${this.id}`, basePayload).pipe(
          switchMap(() => (raw.new_password ? this.api.postAction(`users/${this.id}/reset-password`, { newPassword: raw.new_password }) : of(null)))
        )
      : this.api.post('users', { ...basePayload, password: raw.password });

    request$.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/users']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      'email': 'Email',
      'first_name': 'First Name',
      'last_name': 'Last Name',
      'password': 'Password',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
