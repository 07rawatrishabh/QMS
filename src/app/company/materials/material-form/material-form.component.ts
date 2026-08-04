import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../../../service/api.service';
import { Supplier } from '../../../models';

@Component({
  selector: 'app-material-form',
  templateUrl: './material-form.component.html',
  styleUrls: ['./material-form.component.scss'],
})
export class MaterialFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  submitted = false;

  processes: any[] = [];
  suppliers: Supplier[] = [];

  materialTypes = ['API', 'Excipient', 'Packing Material', 'Solvent', 'Intermediate', 'Finished Good', 'Starting Material', 'Reagent'];
  uomList = ['KG', 'G', 'MG', 'L', 'ML', 'Units', 'Tablets', 'Capsules', 'Vials', 'Ampoules'];
  storageConditions = [
    'Room Temperature (15-25 C)',
    'Cool Place (8-15 C)',
    'Refrigerated (2-8 C)',
    'Frozen (-20 C)',
    'Protect from Light',
    'Protect from Moisture',
    'Flammable Storage',
  ];
  storageTypes = ['Container', 'Bag', 'Box', 'Drum', 'Carboy', 'Vial', 'Ampoule'];
  palletizeOptions = [
    { id: 0, name: 'Not Defined' },
    { id: 1, name: 'On Pallet / In Bin' },
    { id: 2, name: 'Not on Pallet / Bin' },
  ];
  pharmacopoeiaStandards = ['IP', 'BP', 'USP', 'EP', 'JP', 'In-House'];
  hazardClasses = ['Non-Hazardous', 'Flammable', 'Corrosive', 'Toxic', 'Oxidizing', 'Explosive', 'Cytotoxic'];

  materialTypeList = this.toDropdownList(this.materialTypes);
  uomDropdownList = this.toDropdownList(this.uomList);
  storageConditionList = this.toDropdownList(this.storageConditions);
  storageTypeList = this.toDropdownList(this.storageTypes);
  palletizeList = this.palletizeOptions.map((option) => ({ id: option.id, itemName: option.name }));
  pharmacopoeiaList = this.toDropdownList(this.pharmacopoeiaStandards);
  hazardClassList = this.toDropdownList(this.hazardClasses);
  siteList: any[] = [];
  supplierList: any[] = [];
  processList: any[] = [];

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      material_id: ['', [Validators.required, Validators.maxLength(20), Validators.pattern(/^[A-Z0-9\-\/]+$/)]],
      name: ['', [Validators.required, Validators.maxLength(100)]],
      material_type: [[], Validators.required],
      material_group: [''],
      supplier_id: [[]],
      process_id: [[]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      base_uom: [[], Validators.required],
      purchase_uom: [[]],
      batch_managed: [true],
      storage_condition: [[], Validators.required],
      storage_type: [[], Validators.required],
      shelf_life_days: [null, [Validators.required, Validators.min(1)]],
      dimensions: ['', Validators.pattern(/^\d+(\.\d+)?x\d+(\.\d+)?x\d+(\.\d+)?$/)],
      stackable_height: ['', Validators.pattern(/^\d{1,2}(\.\d{1,2})?$/)],
      is_palletized: [[], Validators.required],
      specification_no: ['', Validators.required],
      potency: ['', Validators.required],
      pharmacopoeia: [[]],
      cas_number: [''],
      retest_period_days: [null, Validators.min(1)],
      hazard_classification: [[]],
      is_controlled: [false],
      gmp_compliant: [true],
    });
  }

  get f() {
    return this.form.controls;
  }

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    forkJoin({
      processes: this.api.get<any>('processes', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      suppliers: this.api.getFromRoot<any>('suppliers').pipe(catchError(() => of([]))),
      item: this.isEdit ? this.api.get<any>(`materials/${this.id}`).pipe(catchError(() => of(null))) : of(null),
    }).subscribe(({ processes, suppliers, item }) => {
      this.processes = this.extractList(processes);
      this.suppliers = this.extractList(suppliers);
      this.processList = this.processes.map((process: any) => ({ id: process.id, itemName: process.name }));
      this.supplierList = this.suppliers.map((supplier: any) => this.mapSupplierOption(supplier));

      if (this.isEdit) {
        this.form.get('material_id')?.disable();
        if (item) {
          this.patchForm(item);
        }
      }
    });
  }

  submit() {
    this.submitted = true;
    if (this.form.invalid) {
      this.markAllTouched();
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }

    this.loading = true;
    const payload = this.buildPayload();
    const request = this.isEdit
      ? this.api.put(`materials/${this.id}`, payload)
      : this.api.post('materials', payload);

    request.subscribe({
      next: () => {
        this.snack.open(this.isEdit ? 'Material updated successfully' : 'Material added successfully', '', { duration: 2000 });
        this.router.navigate(['/qms/materials']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving material', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  onReset() {
    this.submitted = false;
    if (this.isEdit) {
      this.api.get<any>(`materials/${this.id}`).subscribe((item) => this.patchForm(item));
      return;
    }

    this.form.reset({ batch_managed: true, gmp_compliant: true, is_controlled: false });
    [
      'material_type',
      'supplier_id',
      'process_id',
      'base_uom',
      'purchase_uom',
      'storage_condition',
      'storage_type',
      'is_palletized',
      'pharmacopoeia',
      'hazard_classification',
    ].forEach((field) => this.form.get(field)?.setValue([]));
  }

  onStackableHeightInput(event: any) {
    const value = event.target.value;
    if (value && value.length > 4) {
      event.target.value = value.slice(0, 4);
    }
    const num = parseFloat(event.target.value);
    if (!isNaN(num) && num > 9.99) {
      event.target.value = '9.99';
    }
    this.form.get('stackable_height')?.setValue(event.target.value, { emitEvent: false });
  }

  private buildPayload() {
    const payload = this.form.getRawValue();
    [
      'material_type',
      'supplier_id',
      'process_id',
      'base_uom',
      'purchase_uom',
      'storage_condition',
      'storage_type',
      'is_palletized',
      'pharmacopoeia',
      'hazard_classification',
    ].forEach((field) => {
      payload[field] = this.getSelectedId(payload[field]);
    });

    payload.supplier_id = payload.supplier_id || null;
    payload.process_id = payload.process_id || null;
    payload.is_palletized = payload.is_palletized === '' ? null : Number(payload.is_palletized);
    return payload;
  }

  private patchForm(item: any) {
    this.form.patchValue({
      ...item,
      material_type: this.toSelectedList(item.material_type, this.materialTypeList),
      supplier_id: this.toSelectedList(item.supplier_id, this.supplierList),
      process_id: this.toSelectedList(item.process_id, this.processList),
      base_uom: this.toSelectedList(item.base_uom, this.uomDropdownList),
      purchase_uom: this.toSelectedList(item.purchase_uom, this.uomDropdownList),
      storage_condition: this.toSelectedList(item.storage_condition, this.storageConditionList),
      storage_type: this.toSelectedList(item.storage_type, this.storageTypeList),
      is_palletized: this.toSelectedList(item.is_palletized, this.palletizeList),
      pharmacopoeia: this.toSelectedList(item.pharmacopoeia, this.pharmacopoeiaList),
      hazard_classification: this.toSelectedList(item.hazard_classification, this.hazardClassList),
    });
  }

  private markAllTouched() {
    Object.values(this.form.controls).forEach((control) => control.markAsTouched());
  }

  private toDropdownList(values: string[]) {
    return values.map((value) => ({ id: value, itemName: value }));
  }

  private extractList(response: any): any[] {
    return response?.items ?? response?.data ?? response?.body?.data ?? response?.body ?? response ?? [];
  }

  private mapSupplierOption(supplier: any) {
    const supplierCode = supplier.supplier_id ?? supplier.supplierId ?? '';
    const supplierName = supplier.name ?? supplier.supplier_name ?? '';
    const label = [supplierCode, supplierName].filter(Boolean).join(' - ') || supplierName || supplierCode || '';

    return {
      id: supplier.id,
      supplier_id: supplierCode,
      name: supplierName,
      itemName: label,
    };
  }

  private getSelectedId(value: any): any {
    if (Array.isArray(value)) {
      return value[0]?.id ?? '';
    }
    return value ?? '';
  }

  private toSelectedList(value: any, options: any[]) {
    if (Array.isArray(value)) {
      return value;
    }
    if (value === undefined || value === null || value === '') {
      return [];
    }
    const match = options.find(
      (option) =>
        String(option.id) === String(value) ||
        String(option.supplier_id) === String(value) ||
        option.itemName === value
    );
    return match ? [match] : [{ id: value, itemName: String(value) }];
  }
}
