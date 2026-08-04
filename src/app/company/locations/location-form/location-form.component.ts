import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { forkJoin } from 'rxjs';

import { ApiService } from '../../../service/api.service';
import { Department, Location } from '../../../models';

@Component({
  selector: 'app-location-form',
  templateUrl: './location-form.component.html',
})
export class LocationFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  departments: Department[] = [];
  locations: Location[] = [];
  locationTypes = ['Warehouse', 'Quarantine', 'Dispensing Booth', 'Production Room', 'Packing Hall', 'QC Lab', 'Finished Goods Store', 'Cold Room', 'Utilities'];
  statuses = ['Active', 'Inactive', 'UnderQualification'];

  constructor(private fb: FormBuilder, private api: ApiService, private route: ActivatedRoute, private router: Router, private snack: MatSnackBar) {
    this.form = this.fb.group({
      // Basic
      name: ['', Validators.required],
      department_id: [null],
      parent_location_id: [null],
      location_type: ['Warehouse'],
      area_code: [''],
      description: [''],
      storage_condition: [''],
      temperature_range: [''],
      humidity_range: [''],
      area_classification: [''],
      picking_order: [null],
      is_quarantine: [false],
      status: ['Active', Validators.required],

      // Identity (dharmaj)
      unique_name: [''],
      firm_name: [''],
      code: [''],

      // Address
      address: [''],
      city_id: [null],
      state_id: [null],
      pin_code: [null],
      city_name: [''],
      country_code: [''],
      latitude: [''],
      longitude: [''],

      // Zone hierarchy (master data ports later — Stage 1.10)
      zone_id: [null],
      region_id: [null],
      territory_id: [null],

      // Contact
      email: ['', [Validators.email]],
      phone: [''],
      upi_no: [''],

      // Compliance
      gst_no: [''],
      pan_no: [''],
      license_no: [''],
      license_expiry: [null],

      // Billing
      billing_address1: [''],
      billing_address2: [''],
      billing_city_id: [null],
      billing_state_id: [null],
      billing_pin_code: [null],

      // Shipping
      shipping_address1: [''],
      shipping_address2: [''],
      shipping_city_id: [null],
      shipping_state_id: [null],
      shipping_pin_code: [null],

      // Flags
      is_customer: [false],
      is_third_party: [false],
      remarks: [''],
    });
  }

  get parentOptions() {
    return this.locations.filter((location) => String(location.id) !== this.id);
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    forkJoin({
      departments: this.api.get<Department[]>('departments'),
      locations: this.api.get<Location[]>('locations'),
    }).subscribe(({ departments, locations }) => {
      this.departments = departments;
      this.locations = locations;
    });

    if (this.isEdit) {
      this.api.get<any>(`locations/${this.id}`).subscribe((item) => this.form.patchValue(item));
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

    const request = this.isEdit
      ? this.api.put(`locations/${this.id}`, this.form.value)
      : this.api.post('locations', this.form.value);

    request.subscribe({
      next: () => {
        this.snack.open('Saved', '', { duration: 2000 });
        this.router.navigate(['/qms/locations']);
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
      'name': 'Name',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
