import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { BPRService } from '../../../service/bpr.service';
import { BmrTemplateService } from '../../../service/bmr-template.service';
import { generateDynamicId } from '../../../service/utils';

interface BmrBatch {
  id: number;
  batch_no: string;
  product_id: number | null;
  product_name: string;
  available_qty: string;
  record: any;
}

@Component({
  selector: 'app-bpr-template-form',
  templateUrl: './bpr-template-form.component.html',
  styleUrl: './bpr-template-form.component.scss'
})
export class BprTemplateFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  isViewMode = false;
  loading = false;

  bmrBatches: BmrBatch[] = [];
  bmrBatchList: any[] = [];
  products: any[] = [];
  materialsList: any[] = [];
  materialsDropdownList: any[] = [];
  processesList: any[] = [];
  processesDropdownList: any[] = [];

  singleDropdownSettings: any = {};

  selectedProductId: number | null = null;
  selectedBatchNo: string = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private bprService: BPRService,
    private bmrTemplateService: BmrTemplateService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      bpr_code:         [{ value: '', disabled: true }],
      bmr_batch_id:     ['', Validators.required],
      product_name:     [''],
      available_qty:    [''],
      packaging_date:   ['', Validators.required],
      status:           ['Draft', Validators.required],
      materials:        this.fb.array([]),
      steps:            this.fb.array([]),
      total_packed_qty: ['', [Validators.required, Validators.min(0)]],
      rejected_qty:     [''],
      label_verified:   [false],
      batch_no_matches: [false],
      expiry_date_correct: [false],
      remarks:          ['']
    });

    this.form.get('bmr_batch_id')!.valueChanges.subscribe(() => {
      this.onBmrChange();
    });
  }

  ngOnInit() {
    this.singleDropdownSettings = {
      singleSelection: true,
      idField: 'id',
      textField: 'itemName',
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    this.loadMasterData();
    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    this.route.queryParams.subscribe(params => {
      this.isViewMode = params['mode'] === 'view';
      if (this.isViewMode) {
        this.form.disable();
      }
    });

    if (this.isEdit) {
      this.loadBpr();
    } else {
      this.form.get('bpr_code')!.setValue(generateDynamicId('BPR'));

      // Two empty material rows by default
      this.addMaterial();
      this.addMaterial();
      
      // Two empty process steps by default
      this.addStep();
      this.addStep();
    }
  }

  loadMasterData() {
    this.api.getFromRoot<any>('company/product/esign').subscribe(res => {
      const rows = res?.data ?? res?.items ?? res ?? [];
      this.mergeProducts(rows);
      this.patchProductNameFromSelectedBmr();
    });

    this.api.get<any>('products', { page: 1, pageSize: 1000 }).subscribe(res => {
      const rows = res?.items ?? res?.data ?? (Array.isArray(res) ? res : []);
      this.mergeProducts(rows);
      this.patchProductNameFromSelectedBmr();
    });

    // Load BMR batches (available completed ones)
    this.bmrTemplateService.list({ page: 1, pageSize: 1000 }).subscribe(res => {
      const items = res?.items ?? res?.data ?? (Array.isArray(res) ? res : []);
      this.bmrBatches = items.map((bmr: any) => this.normalizeBmrBatch(bmr));
      this.bmrBatchList = this.bmrBatches.map(b => ({
        id: b.id,
        itemName: b.batch_no,
        batch_no: b.batch_no,
        product_id: b.product_id,
        product_name: b.product_name,
        available_qty: b.available_qty,
        record: b.record
      }));
    });

    this.api.get<any>('materials', { pageSize: 1000 }).subscribe(res => {
      this.materialsList = res.items ?? res;
      this.materialsDropdownList = this.materialsList.map((m: any) => {
        const code = m.material_code || m.code || m.item_code || m.sku || null;
        const label = code ? `[${code}] ${m.name}` : (m.name || m.material_name || String(m.id));
        return { id: m.id, itemName: label };
      });
    });

    this.api.get<any>('processes', { pageSize: 1000 }).subscribe(res => {
      this.processesList = res.items ?? res;
      this.processesDropdownList = this.processesList.map((p: any) => ({ id: p.id, itemName: p.name }));
    });
  }

  onBmrChange(selectedItem?: any) {
    const raw = this.form.get('bmr_batch_id')?.value;
    const selected = selectedItem ?? (Array.isArray(raw) && raw.length > 0 ? raw[0] : raw);
    const bmrId = this.extractSelectedBmrId(selected);
    if (bmrId) {
      const selectedBmr = this.bmrBatches.find(b => b.id === Number(bmrId));
      this.selectedProductId = null;
      this.selectedBatchNo = '';
      this.form.patchValue({ product_name: '', available_qty: '' }, { emitEvent: false });
      if (selected) {
        this.patchFromBmrRecord(selected);
      }
      if (selectedBmr) {
        this.patchFromBmrRecord(selectedBmr.record);
      }

      this.bmrTemplateService.getById(Number(bmrId)).subscribe({
        next: (bmr) => this.patchFromBmrRecord(bmr),
        error: () => {
          if (!this.form.get('product_name')?.value) {
            this.snack.open('Unable to load product from selected BMR', '', { duration: 2500 });
          }
        }
      });
    } else {
      this.selectedProductId = null;
      this.selectedBatchNo = '';
      this.form.patchValue({ product_name: '', available_qty: '' });
    }
  }

  private normalizeBmrBatch(bmr: any): BmrBatch {
    return {
      id: Number(bmr?.id ?? bmr?.bmr_id ?? bmr?.bmrId),
      batch_no: this.resolveBmrBatchNo(bmr),
      product_id: this.resolveBmrProductId(bmr),
      product_name: this.resolveBmrProductName(bmr),
      available_qty: this.resolveBmrAvailableQty(bmr),
      record: bmr
    };
  }

  private extractSelectedBmrId(selected: any): number | null {
    const value = selected && typeof selected === 'object' ? selected.id : selected;
    return value !== null && value !== undefined && value !== '' && !Array.isArray(value) ? Number(value) : null;
  }

  private patchFromBmrRecord(bmr: any): void {
    if (!bmr) return;
    const productId = this.resolveBmrProductId(bmr);
    const batchNo = this.resolveBmrBatchNo(bmr);
    const productName = this.resolveBmrProductName(bmr);
    const availableQty = this.resolveBmrAvailableQty(bmr);

    if (productId !== null) this.selectedProductId = productId;
    if (batchNo) this.selectedBatchNo = batchNo;

    this.form.patchValue({
      product_name: productName || this.form.get('product_name')?.value || '',
      available_qty: availableQty || this.form.get('available_qty')?.value || ''
    }, { emitEvent: false });
    this.patchProductNameFromSelectedBmr(true);
  }

  private resolveBmrBatchNo(bmr: any): string {
    return String(bmr?.batch_no ?? bmr?.batchNo ?? bmr?.bmr_code ?? bmr?.bmrCode ?? (bmr?.id ? `BMR-${bmr.id}` : ''));
  }

  private resolveBmrProductId(bmr: any): number | null {
    const value =
      bmr?.product_id ??
      bmr?.productId ??
      bmr?.product?.productId ??
      bmr?.product?.id ??
      bmr?.product?.product_id ??
      bmr?.product_details?.id ??
      bmr?.product_details?.product_id ??
      bmr?.product_details?.productId ??
      bmr?.product_info?.id ??
      bmr?.product_info?.product_id ??
      bmr?.product_info?.productId ??
      bmr?.products_info?.id ??
      bmr?.products_info?.product_id ??
      bmr?.products_info?.productId ??
      bmr?.product_data?.id ??
      bmr?.product_data?.product_id ??
      bmr?.product_data?.productId ??
      null;
    return value !== null && value !== undefined && value !== '' ? Number(value) : null;
  }

  private resolveBmrProductName(bmr: any): string {
    const productName = String(
      bmr?.product_name ??
      bmr?.productName ??
      bmr?.product?.name ??
      bmr?.product?.product_name ??
      bmr?.product?.productName ??
      bmr?.product?.display_name ??
      bmr?.product?.displayName ??
      bmr?.product?.sku ??
      bmr?.product_details?.name ??
      bmr?.product_details?.product_name ??
      bmr?.product_details?.productName ??
      bmr?.product_details?.display_name ??
      bmr?.product_details?.displayName ??
      bmr?.product_details?.sku ??
      bmr?.product_info?.name ??
      bmr?.product_info?.product_name ??
      bmr?.product_info?.productName ??
      bmr?.product_info?.display_name ??
      bmr?.product_info?.displayName ??
      bmr?.product_info?.sku ??
      bmr?.products_info?.name ??
      bmr?.products_info?.product_name ??
      bmr?.products_info?.productName ??
      bmr?.products_info?.display_name ??
      bmr?.products_info?.displayName ??
      bmr?.products_info?.sku ??
      bmr?.product_data?.name ??
      bmr?.product_data?.product_name ??
      bmr?.product_data?.productName ??
      bmr?.product_data?.display_name ??
      bmr?.product_data?.displayName ??
      bmr?.product_data?.sku ??
      ''
    );
    if (productName) return productName;

    const productId = this.resolveBmrProductId(bmr);
    return this.findProductName(productId);
  }

  private findProductName(productId: number | null): string {
    if (productId === null) return '';
    const product = this.products.find((p: any) => String(p.id ?? p.product_id) === String(productId));
    return product?.name ?? product?.product_name ?? product?.productName ?? product?.display_name ?? '';
  }

  private mergeProducts(rows: any[]): void {
    const mapped = (rows || []).map((p: any) => ({
      ...p,
      id: p.id ?? p.product_id,
      name: p.name ?? p.product_name ?? p.productName ?? p.display_name ?? p.sku ?? String(p.id ?? p.product_id ?? '')
    }));

    mapped.forEach((product: any) => {
      if (!product.id) return;
      const index = this.products.findIndex((p: any) => String(p.id ?? p.product_id) === String(product.id));
      if (index >= 0) {
        this.products[index] = { ...this.products[index], ...product };
      } else {
        this.products.push(product);
      }
    });
  }

  private patchProductNameFromSelectedBmr(force = false): void {
    if (!this.selectedProductId) return;
    if (!force && this.form.get('product_name')?.value) return;
    const productName = this.findProductName(this.selectedProductId);
    if (productName) {
      this.form.patchValue({ product_name: productName }, { emitEvent: false });
    }
  }

  private resolveBmrAvailableQty(bmr: any): string {
    return String(
      bmr?.available_qty ??
      bmr?.availableQty ??
      bmr?.expected_yield ??
      bmr?.expectedYield ??
      bmr?.actual_qty ??
      bmr?.actualQty ??
      ''
    );
  }

  private extractSingleValue(val: any): any {
    if (Array.isArray(val) && val.length > 0) return val[0].id;
    if (val && val.id !== undefined) return val.id;
    return null;
  }

  loadBpr() {
    this.bprService.getById(Number(this.id)).subscribe(bpr => {
      const data: any = bpr;
      this.selectedProductId = data.product_id || data.productId;
      this.selectedBatchNo = data.batch_no || data.batchNo;

      const bmrId = data.bmr_id || data.bmrId;
      const bmrBatch = this.bmrBatches.find(b => b.id === bmrId);
      const bmrVal = bmrId ? [{ id: bmrId, itemName: bmrBatch?.batch_no || String(bmrId) }] : [];

      this.form.patchValue({
        bpr_code:         data.bpr_no || data.bprNo || '',
        bmr_batch_id:     bmrVal,
        product_name:     data.product?.name || data.product_name || data.productName || '',
        available_qty:    data.available_qty || data.availableQty || '',
        packaging_date:   (data.packaging_date || data.packagingDate) ? String(data.packaging_date || data.packagingDate).slice(0, 10) : '',
        status:           data.status || 'Draft',
        total_packed_qty: data.total_packed_qty ?? data.totalPackedQty ?? '',
        rejected_qty:     data.rejected_qty ?? data.rejectedQty ?? '',
        label_verified:   !!(data.label_verified ?? data.labelVerified),
        batch_no_matches: !!(data.batch_no_matches ?? data.batchNoMatches),
        expiry_date_correct: !!(data.expiry_date_correct ?? data.expiryDateCorrect),
        remarks:          data.remarks || ''
      });

      // Load materials
      const materialsArray = this.form.get('materials') as FormArray;
      materialsArray.clear();
      const materialsData = data.materials || [];
      if (Array.isArray(materialsData)) {
        materialsData.forEach((mat: any) => {
          // Fallback for material_id if missing but name exists
          let matId = mat.material_id || mat.materialId;
          if (!matId && (mat.material_name || mat.name)) {
            const match = this.materialsList.find(m => m.name === (mat.material_name || mat.name));
            if (match) matId = match.id;
          }

          const matItem = this.materialsList.find(m => m.id === matId);
          const matVal = matId
            ? [{ id: matId, itemName: matItem ? (() => { const c = matItem.material_code || matItem.code || matItem.item_code || matItem.sku || null; return c ? `[${c}] ${matItem.name}` : (matItem.name || String(matId)); })() : String(matId) }]
            : [];
          materialsArray.push(this.fb.group({
            material_id:  [matVal, Validators.required],
            qty_required: [mat.qty_required ?? mat.qtyRequired ?? '', [Validators.required, Validators.min(0)]],
            qty_used:     [mat.qty_used ?? mat.qtyUsed ?? '']
          }));
        });
      }
      // Ensure at least 2 rows for materials
      while (materialsArray.length < 2) {
        this.addMaterial();
      }

      // Load process steps
      const stepsArray = this.form.get('steps') as FormArray;
      stepsArray.clear();
      const stepsData = data.processSteps || data.process_steps || [];
      if (Array.isArray(stepsData)) {
        stepsData.forEach((step: any) => {
          // Fallback for process_id if missing but name exists
          let procId = step.process_id || step.processId;
          if (!procId && step.process_name) {
            const match = this.processesList.find(p => p.name === step.process_name);
            if (match) procId = match.id;
          }

          const procItem = this.processesList.find(p => p.id === procId);
          const procVal = procId
            ? [{ id: procId, itemName: procItem?.name || String(procId) }]
            : [];
          stepsArray.push(this.fb.group({
            process_id: [procVal, Validators.required],
            start_time: [step.start_time || step.startTime || ''],
            end_time:   [step.end_time || step.endTime || '']
          }));
        });
      }
      // Ensure at least 2 rows for steps
      while (stepsArray.length < 2) {
        this.addStep();
      }

      if (this.isViewMode) {
        this.form.disable();
      }
    });
  }

  get materials(): FormArray {
    return this.form.get('materials') as FormArray;
  }

  get steps(): FormArray {
    return this.form.get('steps') as FormArray;
  }

  get balanceQty(): string {
    const available = parseFloat(this.form.get('available_qty')?.value || 0);
    const packed    = parseFloat(this.form.get('total_packed_qty')?.value || 0);
    const rejected  = parseFloat(this.form.get('rejected_qty')?.value || 0);
    const balance   = available - packed - rejected;
    return balance >= 0 ? balance.toFixed(2) : '0.00';
  }

  addMaterial() {
    this.materials.push(this.fb.group({
      material_id:  ['', Validators.required],
      qty_required: ['', [Validators.required, Validators.min(0)]],
      qty_used:     ['']
    }));
  }

  removeMaterial(index: number) {
    if (this.materials.length > 2) {
      this.materials.removeAt(index);
    } else {
      this.snack.open('At least two packaging materials are required', '', { duration: 2000 });
    }
  }

  addStep() {
    this.steps.push(this.fb.group({
      process_id: ['', Validators.required],
      start_time: [''],
      end_time:   ['']
    }));
  }

  removeStep(index: number) {
    if (this.steps.length > 2) {
      this.steps.removeAt(index);
    } else {
      this.snack.open('At least two process steps are required', '', { duration: 2000 });
    }
  }

  resetForm() {
    if (this.isEdit) {
      this.loadBpr();
    } else {
      this.form.reset({
        bpr_code: generateDynamicId('BPR'),
        status: 'Draft'
      });
      this.materials.clear();
      this.steps.clear();
      
      this.addMaterial();
      this.addMaterial();
      
      this.addStep();
      this.addStep();
      
      this.form.markAsUntouched();
      this.form.markAsPristine();
    }
  }

  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      this.materials.controls.forEach(group => {
        if (group instanceof FormGroup) {
          Object.keys(group.controls).forEach(k => {
            group.get(k)?.markAsTouched();
          });
        }
      });
      this.steps.controls.forEach(group => {
        if (group instanceof FormGroup) {
          Object.keys(group.controls).forEach(k => {
            group.get(k)?.markAsTouched();
          });
        }
      });
      this.snack.open('Please fill all required fields', '', { duration: 3000 });
      return;
    }

    this.loading = true;
    const formValue = this.form.getRawValue();

    const processSteps = formValue.steps.map((step: any, index: number) => {
      const procId = this.extractSingleValue(step.process_id);
      return {
        step_no:      index + 1,
        process_id:   procId ? parseInt(procId) : null,
        process_name: this.processesList.find(p => p.id === parseInt(procId))?.name || '',
        start_time:   step.start_time,
        end_time:     step.end_time
      };
    });

    const bmrIdRaw = this.extractSingleValue(formValue.bmr_batch_id);

    const payload: any = {
      bpr_no:          formValue.bpr_code,
      bmr_id:          bmrIdRaw ? parseInt(bmrIdRaw) : null,
      batch_no:        this.selectedBatchNo,
      product_id:      this.selectedProductId,
      available_qty:   Number(formValue.available_qty || 0),
      packaging_date:  formValue.packaging_date,
      status:          formValue.status,
      remarks:         formValue.remarks,
      materials:       (formValue.materials || []).map((mat: any) => ({
        ...mat,
        material_id: this.extractSingleValue(mat.material_id)
      })),
      processSteps:    processSteps,
      total_packed_qty:     Number(formValue.total_packed_qty || 0),
      rejected_qty:         Number(formValue.rejected_qty || 0),
      balance_qty:          Number(this.balanceQty),
      label_verified:       formValue.label_verified,
      batch_no_matches:     formValue.batch_no_matches,
      expiry_date_correct:  formValue.expiry_date_correct
    };

    const req = this.isEdit
      ? this.bprService.update(Number(this.id), payload)
      : this.bprService.create(payload);

    req.subscribe({
      next: () => {
        this.snack.open('BPR saved successfully', '', { duration: 2000 });
        this.router.navigate(['/qms/bpr-templates']);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving BPR', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }
}

