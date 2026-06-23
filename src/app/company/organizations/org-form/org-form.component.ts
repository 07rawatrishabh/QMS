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

@Component({
  selector: 'app-org-form',
  templateUrl: './org-form.component.html',
})
export class OrgFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      legal_entity_name: ['', Validators.required],
      company_code: ['', Validators.required],
      country: ['India', Validators.required],
      regulatory_license_no: ['', Validators.required],
      status: ['Active', Validators.required],
      description: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`organizations/${this.id}`).subscribe((item) => this.form.patchValue(item));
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
    const request = this.isEdit ? this.api.put(`organizations/${this.id}`, this.form.value) : this.api.post('organizations', this.form.value);
    request.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/organizations']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }
}
