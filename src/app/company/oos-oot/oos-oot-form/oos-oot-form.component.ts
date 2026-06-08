import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { ToastrService } from 'ngx-toastr';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';

@Component({
  selector: 'app-oos-oot-form',
  templateUrl: './oos-oot-form.component.html',
  styleUrl: './oos-oot-form.component.css',
})
export class OosOotFormComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  isEdit = false;
  id: string | null = null;

  // E-sign
  signData: any = null;
  currentRecordId: any = null;

  products: any[] = [];
  materials: any[] = [];

  testNames = ['Assay', 'Dissolution', 'Disintegration', 'Water Content', 'pH', 'Viscosity', 'Particle Size', 'Microbial', 'Sterility', 'Endotoxin', 'Potency', 'Identity', 'Other'].map(x => ({ id: x, name: x }));
  severities = ['Low', 'Medium', 'High', 'Critical'].map(x => ({ id: x, name: x }));
  resultUnits = ['%', 'mg', 'mg/mL', 'ug/mL', 'IU/mL', 'CFU/mL', 'EU/mL', 'NTU', 'cP', 'pH', 'mm', 'min'].map(x => ({ id: x, name: x }));

  analysts = ['John Doe', 'Jane Smith', 'Robert Johnson', 'Emily Davis'].map(x => ({ id: x, name: x }));
  laboratories = ['Microbiology Lab', 'Stability Lab', 'QC Lab', 'Analytical Lab'].map(x => ({ id: x, name: x }));
  departments = ['Quality Control', 'Quality Assurance', 'Production', 'R&D'].map(x => ({ id: x, name: x }));
  instruments = ['HPLC-001', 'GC-002', 'UV-003', 'MIX-004'].map(x => ({ id: x, name: x }));

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'name',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    itemsShowLimit: 1,
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
  };

  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  formSubmitted = false;

  isFieldInvalid(fieldName: string): boolean {
    const ctrl = this.form.get(fieldName);
    return !!(ctrl && (ctrl.invalid && (ctrl.touched || this.formSubmitted)));
  }

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    private _ai: AiAssistantService,
  ) {}

  getFormValidationErrors() {
    const errors: any = {};
    Object.keys(this.form.controls).forEach(key => {
      const controlErrors = this.form.get(key)?.errors;
      if (controlErrors != null) {
        errors[key] = controlErrors;
      }
    });
    return errors;
  }

  ngOnInit() {
    this.form = this.fb.group({
      event_type: ['OOS', Validators.required],
      title: ['', Validators.required],
      product_id: [null, Validators.required],
      material_id: [null],
      batch_no: ['', Validators.required],
      test_name: [null, Validators.required],
      test_method: [''],
      specification_min: [null, Validators.required],
      specification_max: [null, Validators.required],
      specification_unit: [null, Validators.required],
      observed_result: [null, Validators.required],
      result_unit: [null, Validators.required],
      date_of_analysis: ['', Validators.required],
      laboratory: [null, Validators.required],
      department: [null, Validators.required],
      analyst_name: [null, Validators.required],
      instrument_id: [null],
      severity: [null, Validators.required],
      description: [''],
      trend_limit_min: [null],
      trend_limit_max: [null],
    });

    this.api.getFromRoot<any>('company/product/esign').subscribe((response) => {
      this.products = (response?.data ?? response?.items ?? response ?? []).map((product: any) => ({
        id: product.id ?? product.product_id,
        name: product.name || product.product_name || product.product_id || `Product ${product.id}`,
      }));

      if (this.isEdit && this.form.get('product_id')?.value) {
        const pid = this.form.get('product_id')?.value;
        if (!Array.isArray(pid)) {
          const match = this.products.find((x: any) => String(x.id) === String(pid));
          if (match) {
            this.form.get('product_id')?.setValue([{ id: match.id, name: match.name }], { emitEvent: false });
          }
        }
      }
    });
    this.api.get<any>('materials', { pageSize: 1000 }).subscribe((response) => this.materials = response.items ?? response);
    
    this.api.getFromRoot<any>('company/user-access/department-list', { all: true }).subscribe((response: any) => {
      const items = response.items ?? response;
      this.departments = items.map((x: any) => ({ id: x.department_name, name: x.department_name }));
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id && this.route.snapshot.url.some((segment) => segment.path === 'edit');

    if (this.isEdit) {
      this.api.get<any>(`oos-oot/${this.id}`).subscribe((item) => {
        const patchData = {
          ...item,
          date_of_analysis: item.date_of_analysis ? item.date_of_analysis.substring(0, 10) : '',
        };
        
        // Wrap for multiselect
        if (item.product_id) {
          patchData.product_id = [{ id: item.product_id, name: item.product_name || 'Selected Product' }];
        }
        if (item.material_id) {
          patchData.material_id = [{ id: item.material_id, name: item.material_name || 'Selected Material' }];
        }
        if (item.severity) {
          patchData.severity = [{ id: item.severity, name: item.severity }];
        }
        if (item.test_name) {
          patchData.test_name = [{ id: item.test_name, name: item.test_name }];
        }
        if (item.specification_unit) {
          patchData.specification_unit = [{ id: item.specification_unit, name: item.specification_unit }];
        }
        if (item.result_unit) {
          patchData.result_unit = [{ id: item.result_unit, name: item.result_unit }];
        }
        
        if (item.analyst_name) {
          patchData.analyst_name = [{ id: item.analyst_name, name: item.analyst_name }];
        }
        if (item.laboratory) {
          patchData.laboratory = [{ id: item.laboratory, name: item.laboratory }];
        }
        if (item.department) {
          patchData.department = [{ id: item.department, name: item.department }];
        }
        if (item.instrument_id) {
          patchData.instrument_id = [{ id: item.instrument_id, name: item.instrument_id }];
        }

        this.form.patchValue(patchData);
      });
    }
  }

  get isOot() {
    return this.form.get('event_type')?.value === 'OOT';
  }

  getPayload() {
    const payload = { ...this.form.value };
    if (Array.isArray(payload.product_id) && payload.product_id.length > 0) {
      payload.product_id = payload.product_id[0].id;
    }
    if (Array.isArray(payload.material_id) && payload.material_id.length > 0) {
      payload.material_id = payload.material_id[0].id;
    } else {
      payload.material_id = null;
    }

    ['severity', 'test_name', 'specification_unit', 'result_unit', 'analyst_name', 'laboratory', 'department', 'instrument_id'].forEach(field => {
      if (Array.isArray(payload[field]) && payload[field].length > 0) {
        payload[field] = payload[field][0].id;
      } else if (Array.isArray(payload[field]) && payload[field].length === 0) {
        payload[field] = null;
      }
    });
    return payload;
  }

  submit() {
    this.formSubmitted = true;
    if (this.form.invalid) {
      this.toastr.error('Please fill all required fields');
      return;
    }
    this.loading = true;
    const payload = this.getPayload();

    // The user wants eSign on "Submit". For new records, we Save then trigger Submit.
    const req = this.isEdit ? this.api.put(`oos-oot/${this.id}`, payload) : this.api.post('oos-oot', payload);

    req.subscribe({
      next: (response: any) => {
        const recordId = response.id ?? this.id;
        // Automatically trigger "Submit for Investigation" which contains the eSign logic
        this.api.postAction(`oos-oot/${recordId}/submit-phase1`, {}).subscribe({
          next: (res: any) => {
            this.loading = false;
            if (res.process_id) {
              this.toastr.success('Event created successfully.');
              this.getPendingSignatureDetails(res.process_id, recordId);
            } else {
              this.toastr.success('Event submitted successfully');
              this.router.navigate(['/qms/oos-oot']);
            }
          },
          error: e => {
            this.loading = false;
            this.toastr.warning('Event saved as draft, but submission failed.');
            this.router.navigate(['/qms/oos-oot', recordId]);
          }
        });
      },
      error: (error: any) => {
        this.toastr.error(error.error?.message || 'Error');
        this.loading = false;
      },
    });
  }

  submitForInvestigation() {
    // This is now redundant but kept for the explicit button if needed
    this.submit();
  }

  getPendingSignatureDetails(processId: string, recordId: string): void {
    this.currentRecordId = recordId;
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.OOS_OOT, // 603
      process_id: processId,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.currentRecordId = null;
    this.router.navigate(['/qms/oos-oot']);
  }
}
