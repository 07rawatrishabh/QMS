import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';

@Component({
  selector: 'app-process-form',
  templateUrl: './process-form.component.html',
  styleUrls: ['./process-form.component.css']
})
export class ProcessFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  loading = false;
  sopsList: any[] = [];
  selectedSops: any[] = [];

  processTypes = [
    'Dispensing', 'Granulation (Wet)', 'Granulation (Dry)', 'Blending / Mixing',
    'Compression', 'Coating (Film)', 'Coating (Sugar)', 'Encapsulation',
    'Filling (Liquid)', 'Filling (Powder)', 'Sterilization', 'Lyophilization',
    'Filtration', 'Inspection', 'Primary Packaging', 'Secondary Packaging',
    'Labelling', 'QC Sampling', 'Cleaning', 'Other'
  ];

  processPhases = [
    'Pre-Manufacturing', 'Manufacturing', 'In-Process Testing',
    'Packaging', 'QC Release', 'Finished Goods'
  ];

  riskLevels = ['Critical', 'Major', 'Minor'];

  validationStatuses = [
    'Validated', 'Qualification in Progress', 'Revalidation Required', 'Not Required'
  ];

  envClasses = ['Grade A', 'Grade B', 'Grade C', 'Grade D', 'ISO 5', 'ISO 7', 'ISO 8', 'Unclassified'];

  regulatoryClassifications = ['API', 'Drug Product', 'Intermediate', 'Excipient', 'Medical Device', 'Other'];

  statusOptions = ['Draft', 'Under Review', 'Approved', 'Obsolete'];

  batchSizeUoms = ['kg', 'g', 'L', 'mL', 'units', 'pcs'];

  sopDropdownSettings = {
    singleSelection: false,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Select All',
    unSelectAllText: 'Unselect All',
    itemsShowLimit: 3,
    allowSearchFilter: true,
  };

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      // Section 1: Identification
      name:                      ['', Validators.required],
      process_type:              ['', Validators.required],
      process_phase:             [''],
      description:               ['', Validators.required],
      objective:                 [''],

      // Section 2: Regulatory & Classification
      regulatory_classification: [''],
      risk_level:                [''],
      validation_status:         [''],
      gmp_applicable:            [true],
      regulatory_ref:            [''],

      // Section 3: Facility & Environment
      manufacturing_area:        [''],
      environmental_class:       [''],
      temperature_min:           [null],
      temperature_max:           [null],
      humidity_min:              [null],
      humidity_max:              [null],

      // Section 4: Process Parameters
      standard_batch_size:       [''],
      batch_size_uom:            ['kg'],
      process_duration:          [''],
      yield_target:              [null],
      yield_tolerance:           [null],

      // Section 5: Critical Attributes (dynamic rows)
      critical_process_params:   this.fb.array([]),
      critical_quality_attrs:    this.fb.array([]),
      in_process_controls:       this.fb.array([]),

      // Section 6: References
      required_equipment:        [''],
      sop_references:            [[]],
      bmr_template_ref:          [''],

      // Section 7: Versioning
      effective_date:            [''],
      review_due_date:           [''],
      prepared_by:               [''],
      reviewed_by:               [''],
      status:                    ['Draft'],

      // Section 8: Remarks
      special_instructions:      [''],
      remarks:                   [''],
    });
  }

  ngOnInit() {
    this.api.get<any>('sops', { pageSize: 1000 }).subscribe(res => {
      const list = res.items ?? res ?? [];
      this.sopsList = list.map((s: any) => ({
        id: s.id,
        name: s.sop_number ? `[${s.sop_number}] ${s.title || s.name || ''}` : (s.title || s.name || String(s.id))
      }));
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    if (this.isEdit) {
      this.api.get<any>(`processes/${this.id}`).subscribe(item => {
        // Patch scalar fields
        this.form.patchValue({
          ...item,
          effective_date: item.effective_date ? item.effective_date.substring(0, 10) : '',
          review_due_date: item.review_due_date ? item.review_due_date.substring(0, 10) : '',
          sop_references: [],
        });

        // Restore selected SOPs from saved JSON array of ids
        if (Array.isArray(item.sop_references) && item.sop_references.length) {
          // sop_references stored as array of {id, name} objects or plain ids
          this.selectedSops = item.sop_references.map((s: any) => {
            if (typeof s === 'object' && s.id) return s;
            const found = this.sopsList.find(x => x.id === s || x.id === Number(s));
            return found || { id: s, name: String(s) };
          });
          this.form.get('sop_references')!.setValue(this.selectedSops);
        }

        // Rebuild dynamic arrays
        this.rebuildArray('critical_process_params', item.critical_process_params, ['parameter', 'target', 'range', 'uom']);
        this.rebuildArray('critical_quality_attrs',  item.critical_quality_attrs,  ['attribute', 'specification', 'test_method']);
        this.rebuildArray('in_process_controls',     item.in_process_controls,     ['control_point', 'test', 'acceptance_criteria', 'frequency']);
      });
    }
  }

  // ── Dynamic array helpers ──────────────────────────────────────────────────

  get cpps(): FormArray { return this.form.get('critical_process_params') as FormArray; }
  get cqas(): FormArray { return this.form.get('critical_quality_attrs') as FormArray; }
  get ipcs(): FormArray { return this.form.get('in_process_controls') as FormArray; }

  addCpp()  { this.cpps.push(this.fb.group({ parameter: [''], target: [''], range: [''], uom: [''] })); }
  addCqa()  { this.cqas.push(this.fb.group({ attribute: [''], specification: [''], test_method: [''] })); }
  addIpc()  { this.ipcs.push(this.fb.group({ control_point: [''], test: [''], acceptance_criteria: [''], frequency: [''] })); }

  removeCpp(i: number)  { this.cpps.removeAt(i); }
  removeCqa(i: number)  { this.cqas.removeAt(i); }
  removeIpc(i: number)  { this.ipcs.removeAt(i); }

  private rebuildArray(key: string, data: any[], keys: string[]) {
    const arr = this.form.get(key) as FormArray;
    arr.clear();
    if (!Array.isArray(data)) return;
    data.forEach(row => {
      const group: any = {};
      keys.forEach(k => group[k] = [row[k] || '']);
      arr.push(this.fb.group(group));
    });
  }

  // ── Form helpers ───────────────────────────────────────────────────────────

  isInvalid(f: string) {
    const ctrl = this.form.get(f);
    return !!(ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched));
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }
    this.loading = true;
    const raw = this.form.getRawValue();

    const req = this.isEdit
      ? this.api.put(`processes/${this.id}`, raw)
      : this.api.post('processes', raw);

    req.subscribe({
      next: () => {
        this.snack.open(this.isEdit ? 'Process updated' : 'Process created', '', { duration: 2000 });
        this.router.navigate(['/qms/processes']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving process', '', { duration: 3000 });
        this.loading = false;
      },
    });
  }
}
