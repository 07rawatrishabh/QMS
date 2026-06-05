import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api-service/api-service.service';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';
import { DepartmentLookupService } from '../../../service/department-lookup.service';
import { GLOBAL_CONSTANT } from '../../../../globalConstant';
import { environment } from '../../../../environments/environment';
import { LocalService } from '../../../service/storage/local.service';
import { ENDPOINTS } from '../../../common/endpoints';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-change-form',
  templateUrl: './change-form.component.html',
  styleUrl: './change-form.component.css',
})
export class ChangeFormComponent implements OnInit {
  form: FormGroup;
  loading = false;
  products: any[] = [];
  productList: any[] = [];
  processes: any[] = [];
  processList: any[] = [];
  assetList: any[] = [];
  departmentList: any[] = [];
  id: string | null = null;
  isEdit = false;
  fromCapaId: string | null = null;

  affectedItemTypes = ['Product', 'Process', 'Asset'];
  affectedItemList: any[] = [];
  selectedAffectedTypes: Set<string> = new Set();

  dropdownSettings = {
    singleSelection: true,
    idField: 'id',
    textField: 'itemName',
    allowSearchFilter: true,
    closeDropDownOnSelection: true
  };

  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  // E-sign
  signData: any = null;
  processId: any = null;
  currentRecordId: any = null;
  permittedModulesList: any;
  moduleIds: any;
  esign_status: any = 1;
  localData: any;

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService,
    private aiService: AiAssistantService,
    private departmentLookup: DepartmentLookupService,
    private localStorageService: LocalService,
  ) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble);
    this.form = this.fb.group({
      title: ['', Validators.required],
      change_type: ['Minor', Validators.required],
      department: [[]],
      affected_item_type: [''],
      affected_item: ['', Validators.required],
      product_id: [null],
      process_id: [null],
      capa_id: [null],
      current_state: ['', Validators.required],
      proposed_state: ['', Validators.required],
      reason: ['', Validators.required],
      proposal: ['', Validators.required],
      regulatory_impact: ['None', Validators.required],
      effective_date: ['', Validators.required],
      validation_required: [false],
      training_required: [false],
      impact_on_quality: ['', Validators.required],
      impact_on_safety: ['', Validators.required],
      impact_on_product: ['', Validators.required],
      impact_on_documentation: ['', Validators.required],
      impact_on_environment: ['', Validators.required],
      impact_on_other: ['', Validators.required],
    });
  }

  ngOnInit() {
    this.getEsignAccessModules();
    this.departmentLookup.getDropdownOptions('name').subscribe((departments) => {
      this.departmentList = departments;
      const value = this.form.get('department')?.value;
      if (value && !Array.isArray(value)) {
        this.form.get('department')?.setValue([this.findDepartment(value)], { emitEvent: false });
      }
    });

    this.api.get('company/product/esign', true).subscribe((response: any) => {
      const body = response?.body ?? response;
      const raw = body?.data ?? body?.items ?? body ?? [];
      this.products = Array.isArray(raw) ? raw : (raw.data || raw.items || []);
      this.productList = this.products.map((p: any) => ({
        id: p.id ?? p.product_id,
        itemName: p.name || p.product_name || p.product_id || `Product ${p.id}`,
      }));
      if (this.isEdit && this.form.get('product_id')?.value) {
         const pid = this.form.get('product_id')?.value;
         if (!Array.isArray(pid)) {
           const match = this.products.find((x: any) => String(x.id ?? x.product_id) === String(pid));
           if (match) {
             this.form.get('product_id')?.setValue([{
               id: match.id ?? match.product_id,
               itemName: match.name || match.product_name || match.product_id || `Product ${match.id}`,
             }], { emitEvent: false });
           }
         }
      }
    });
    this.api.get('api/v1/processes', true).subscribe((response: any) => {
      const body = response?.body ?? response;
      this.processes = body.items || body.data || [];
      this.processList = this.processes.map(p => ({ id: p.id, itemName: p.name }));
      if (this.isEdit && this.form.get('process_id')?.value) {
         const pid = this.form.get('process_id')?.value;
         if (!Array.isArray(pid)) {
           const match = this.processes.find(x => x.id === pid);
           if (match) this.form.get('process_id')?.setValue([{ id: match.id, itemName: match.name }], { emitEvent: false });
         }
      }
    });
    this.api.get('api/v1/assets', true).subscribe((response: any) => {
      const body = response?.body ?? response;
      const items = body?.items ?? body?.data ?? body ?? [];
      this.assetList = items.map((a: any) => ({
        id: a.id ?? a.asset_id,
        itemName: a.asset_id ? `${a.asset_id} — ${a.name || ''}` : (a.name || String(a.id)),
      }));
    });

    // Smart: auto-set regulatory_impact to 'High' when change_type is 'Emergency'
    this.form.get('change_type')!.valueChanges.subscribe(type => {
      if (type === 'Emergency') {
        this.form.get('regulatory_impact')!.setValue('High');
      }
    });

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;
    this.fromCapaId = this.route.snapshot.queryParamMap.get('from_capa');

    if (this.isEdit) {
      this.api.get(`api/v1/changes/${this.id}`, true).subscribe((response: any) => {
        const item = response?.body ?? response;
        const payload = { ...item, effective_date: item.effective_date ? item.effective_date.substring(0, 10) : '' };
        if (item.product_id) payload.product_id = [{ id: item.product_id, itemName: `Product ${item.product_id}` }];
        if (item.process_id) payload.process_id = [{ id: item.process_id, itemName: `Process ${item.process_id}` }];
        if (item.department) payload.department = [this.findDepartment(item.department)];
        if (item.affected_item_type) {
          const types: string[] = Array.isArray(item.affected_item_type)
            ? item.affected_item_type
            : item.affected_item_type.split(',').map((t: string) => t.trim());
          setTimeout(() => {
            types.forEach((t: string) => this.toggleAffectedType(t));
            if (item.affected_item) {
              const match = this.affectedItemList.find(x => x.itemName === item.affected_item || String(x.id) === String(item.affected_item));
              this.form.patchValue({ affected_item: match ? [match] : [{ id: item.affected_item, itemName: item.affected_item }] });
            }
          }, 600);
        }
        this.form.patchValue(payload);
      });
    } else if (this.fromCapaId) {
      this.api.get(`api/v1/capas/${this.fromCapaId}`, true).subscribe((response: any) => {
        const capa = response?.body ?? response;
        this.form.patchValue({
          title: `Change from CAPA: ${capa.title || capa.capa_id}`,
          reason: `Implementation of CAPA: ${capa.capa_id}`,
          proposal: capa.corrective_action || capa.preventive_action || '',
          capa_id: capa.id,
        });
        if (capa.product_id) {
          setTimeout(() => {
            const match = this.productList.find((x: any) => String(x.id) === String(capa.product_id));
            if (match) this.form.patchValue({ product_id: [match] });
          }, 600);
        }
      });
    }
  }

  private findDepartment(value: any) {
    return this.departmentList.find(department => String(department.id) === String(value) || department.itemName === value)
      || { id: value, itemName: String(value) };
  }

  toggleAffectedType(type: string) {
    if (this.selectedAffectedTypes.has(type)) {
      if (this.selectedAffectedTypes.size === 1) return; // at least one must stay selected
      this.selectedAffectedTypes.delete(type);
    } else {
      this.selectedAffectedTypes.add(type);
    }
    this.form.get('affected_item')!.setValue([]);
    this.rebuildAffectedItemList();
    this.form.get('affected_item_type')!.setValue([...this.selectedAffectedTypes].join(','));
  }

  private rebuildAffectedItemList() {
    const list: any[] = [];
    if (this.selectedAffectedTypes.has('Product')) {
      list.push(...this.productList.map(x => ({ ...x, itemName: `[Product] ${x.itemName}` })));
    }
    if (this.selectedAffectedTypes.has('Process')) {
      list.push(...this.processList.map(x => ({ ...x, itemName: `[Process] ${x.itemName}` })));
    }
    if (this.selectedAffectedTypes.has('Asset')) {
      list.push(...this.assetList.map(x => ({ ...x, itemName: `[Asset] ${x.itemName}` })));
    }
    this.affectedItemList = list;
  }

  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.toastr.error('Please fill all required fields');
      return;
    }
    this.loading = true;

    // Read fresh from storage — constructor value may be stale
    const localData = this.localStorageService.getJsonValue(environment.typeDouble);
    const roleId = Number(localData?.role_id ?? localData?.roleId ?? 99);

    this.esign_status = 1;
    if (!this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.CHANGE_CONTROL)) {
      this.esign_status = 2;
    }
    if ([0, 1, 2].includes(roleId)) {
      this.esign_status = 2;
    }

    const payload = { ...this.form.value };
    payload.esign_status = this.esign_status;

    // affected_item: store the display name, not the id
    if (Array.isArray(payload.affected_item) && payload.affected_item.length > 0) {
      payload.affected_item = payload.affected_item[0].itemName;
    } else if (Array.isArray(payload.affected_item)) {
      payload.affected_item = null;
    }
    for (const key of Object.keys(payload)) {
      if (key === 'affected_item' || key === 'esign_status') continue;
      if (Array.isArray(payload[key]) && payload[key].length > 0 && payload[key][0].id !== undefined) {
        payload[key] = payload[key][0].id;
      } else if (Array.isArray(payload[key]) && payload[key].length === 0) {
        payload[key] = null;
      }
    }

    const req = this.isEdit ? this.api.put(`api/v1/changes/${this.id}`, payload, true) : this.api.post('api/v1/changes', payload, true);
    req.subscribe({
      next: (response: any) => {
        const body = response?.body ?? response;
        if (body?.success == 1 || body?.id || this.id) {
          this.toastr.success(this.isEdit ? 'Updated' : 'Created');
          
          if (this.hasEsignModule(GLOBAL_CONSTANT.FEATURES.CHANGE_CONTROL) && ![0, 1, 2].includes(roleId)) {
            this.processId = body.process_id;
            this.currentRecordId = this.isEdit ? this.id : (body.id || body.data?.id);
            this.getPendingSignatureDetails(this.processId);
          } else {
            this.router.navigate(['/qms/changes', body.id || body.data?.id || this.id]);
          }
        } else {
          this.toastr.error(body?.message || 'Error');
          this.loading = false;
        }
      },
      error: (error: any) => {
        this.toastr.error(error.error?.message || 'Error');
        this.loading = false;
      }
    });
  }

  // ── E-Sign ──────────────────────────────────────────────────────────────────

  getPendingSignatureDetails(process_id: string): void {
    this.signData = {
      feature_id: GLOBAL_CONSTANT.FEATURES.CHANGE_CONTROL,  // 602
      process_id: process_id,
    };
  }

  onModalClosed(e: any): void {
    this.signData = null;
    this.router.navigate(['/qms/changes']);
  }

  getEsignAccessModules(): void {
    this.api.get(ENDPOINTS.controlPanel.getPermittedModule, true).subscribe(
      (response: any) => {
        const body = response.body ?? response;
        if (body.success == 1) {
          this.permittedModulesList = body.data;
          this.moduleIds = this.permittedModulesList.map((m: any) => m.feature_id || m.id);
        }
      },
      (error) => console.error(error)
    );
  }

  hasEsignModule(...ids: number[]): boolean {
    if (!this.moduleIds) return false;
    return ids.some(id => this.moduleIds.includes(id));
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldLabel(fieldName: string): string {
    const labels: Record<string, string> = {
      'title': 'Title',
      'proposal': 'Proposal / Background',
    };
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');
  }
}
