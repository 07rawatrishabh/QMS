import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { ApiService } from '../../../service/api.service';
import { Location } from '../../../models';

@Component({
  selector: 'app-department-form',
  templateUrl: './department-form.component.html',
})
export class DepartmentFormComponent implements OnInit {
  form: FormGroup;
  locations: Location[] = [];
  id: string | null = null;
  isEdit = false;
  loading = false;

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      location_id: [null, Validators.required],
      name: ['', Validators.required],
      department_type: ['', Validators.required],
      cost_center: ['', Validators.required],
      head: ['', Validators.required],
      contact_email: ['', Validators.required],
      status: ['Active', Validators.required],
      description: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.api.get<any>('locations', { pageSize: 1000 }).subscribe((res) => (this.locations = res.items ?? res));
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`departments/${this.id}`).subscribe((item) => this.form.patchValue(item));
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
    const request = this.isEdit ? this.api.put(`departments/${this.id}`, this.form.value) : this.api.post('departments', this.form.value);
    request.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/departments']);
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
      'name': 'Department Name',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
