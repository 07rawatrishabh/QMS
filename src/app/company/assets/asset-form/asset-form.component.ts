import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';

@Component({
  selector: 'app-asset-form',
  templateUrl: './asset-form.component.html',
  styleUrls: ['./asset-form.component.css']
})
export class AssetFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  processes: any[] = [];
  locations: any[] = [];
  equipmentTypes = ['Production Equipment', 'Utility', 'Packing Line', 'Laboratory Instrument', 'Inspection Device'];

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      equipment_type: ['Production Equipment', Validators.required],
      equipment_category: ['', Validators.required],
      location_id: [null, Validators.required],
      process_id: [null, Validators.required],
      manufacturer: ['', Validators.required],
      model_number: ['', Validators.required],
      serial_number: ['', Validators.required],
      install_date: ['', Validators.required],
      qualification_status: ['Qualified', Validators.required],
      calibration_required: [false, Validators.required],
      maintenance_frequency_days: [null, Validators.required],
      criticality: ['Medium', Validators.required],
    });
  }

  ngOnInit() {
    this.api.get<any>('processes', { pageSize: 1000 }).subscribe((res) => (this.processes = res.items ?? res));
    this.api.get<any>('locations', { pageSize: 1000 }).subscribe((res) => (this.locations = res.items ?? res));
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    if (this.isEdit) {
      this.api.get<any>(`assets/${this.id}`).subscribe((item) => this.form.patchValue({ ...item, install_date: item.install_date ? String(item.install_date).slice(0, 10) : '' }));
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
    const request = this.isEdit ? this.api.put(`assets/${this.id}`, this.form.value) : this.api.post('assets', this.form.value);
    request.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/assets']);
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
      'name': 'Asset Name',
      'description': 'Description',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
