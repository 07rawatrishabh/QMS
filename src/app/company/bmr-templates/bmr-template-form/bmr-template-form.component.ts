import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ApiService } from '../../../service/api.service';
import { ApiService as LegacyApiService } from '../../../service/api-service/api-service.service';
import { BmrTemplateService } from '../../../service/bmr-template.service';
import { generateDynamicId } from '../../../service/utils';
import { environment } from '../../../../environments/environment';
import { AiAssistantService, AiSuggestion } from '../../../service/ai-assistant.service';

@Component({
  selector: 'app-bmr-template-form',
  templateUrl: './bmr-template-form.component.html',
  styleUrl: './bmr-template-form.component.scss'
})
export class BmrTemplateFormComponent implements OnInit {
  form: FormGroup;
  id: string | null = null;
  isEdit = false;
  isViewMode = false;
  loading = false;
  aiOpen = false;
  applyAi(s: AiSuggestion) {
    const ctrl = this.form.get(s.field);
    if (ctrl) { ctrl.patchValue(s.value); }
  }

  products: any[] = [];
  productList: any[] = [];
  batchList: any[] = [];
  recipeList: any[] = [];
  recipesRaw: any[] = [];
  selectedRecipe: any = null;
  materialsList: any[] = [];
  materialsDropdownList: any[] = [];
  rawMaterialsMaster: any[] = [];
  uoms: any[] = [];
  uomList: any[] = [];
  assetsList: any[] = [];
  processesList: any[] = [];
  sopsList: any[] = [];

  dropdownSettings: any = {};
  singleDropdownSettings: any = {};
  private isPatchingTemplate = false;

  get isRecipeMaterialsLocked(): boolean {
    return !!this.selectedRecipe;
  }

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private http: HttpClient,
    private legacyApi: LegacyApiService,
    private templateService: BmrTemplateService,
    private route: ActivatedRoute,
    private router: Router,
    private snack: MatSnackBar
  ) {
    this.form = this.fb.group({
      bmr_code: [{ value: '', disabled: true }],
      bmr_name: ['', Validators.required],
      product_id: [null, Validators.required],
      batch_no: [[]],
      recipe_id: [[]],
      expected_yield: ['', [Validators.required, Validators.min(0)]],
      uom: ['', Validators.required],
      status: ['Active', Validators.required],
      equipments: [[]],
      processes: [[]],
      sops: [[]],
      materials: this.fb.array([]),
      remarks: ['']
    });

    this.form.get('product_id')!.valueChanges.subscribe(val => {
      if (this.isPatchingTemplate) return;
      const productId = Array.isArray(val) && val.length ? val[0].id : null;
      this.batchList = [];
      this.form.get('batch_no')!.setValue([]);
      if (productId) this.loadBatches(productId);
    });

    this.form.get('recipe_id')!.valueChanges.subscribe(val => {
      const recipeId = Array.isArray(val) && val.length ? val[0].id : null;
      this.selectedRecipe = recipeId ? this.recipesRaw.find(r => r.id === recipeId) : null;
      if (this.selectedRecipe) {
        this.autoFillMaterials();
      } else {
        this.syncMaterialLockState();
      }
    });

    this.form.get('expected_yield')!.valueChanges.subscribe(() => {
      if (this.selectedRecipe) this.autoFillMaterials();
    });
  }

  ngOnInit() {
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'id',
      textField: 'name',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };

    this.singleDropdownSettings = {
      singleSelection: true,
      idField: 'id',
      textField: 'itemName',
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    this.id = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.id;

    this.route.queryParams.subscribe(params => {
      this.isViewMode = params['mode'] === 'view';
      if (this.isViewMode) {
        this.form.disable();
      }
    });

    const token = localStorage.getItem('access_token') || '';
    const headers = { 'x-access-token': token };

    forkJoin({
      products:   this.api.getFromRoot<any>('company/product/esign').pipe(catchError(() => of({ data: [] }))),
      materials:  this.api.get<any>('materials', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      rawMaterials: this.legacyApi.get('updatedcommon/raw-materials', true).pipe(catchError(() => of({ body: { data: [] } }))),
      uoms:       this.legacyApi.get('updatedcommon/uom/esign', true).pipe(catchError(() => of({ body: { data: [] } }))),
      assets:     this.api.get<any>('assets', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      processes:  this.api.get<any>('processes', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      sops:       this.api.get<any>('sops', { pageSize: 1000 }).pipe(catchError(() => of({ items: [] }))),
      recipes:    this.http.get<any>(`${environment.apiURL}sfg/listing/all`, { headers }).pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ products, materials, rawMaterials, uoms, assets, processes, sops, recipes }) => {
        const productRows = products?.data ?? products?.items ?? products ?? [];
        this.products = productRows.map((p: any) => ({
          ...p,
          id: p.id ?? p.product_id,
          name: p.name || p.product_name || p.product_id || `Product ${p.id}`,
        }));
        this.productList = this.products.map((p: any) => ({ id: p.id, itemName: p.name }));
        this.loadAllBatches(this.products.map((p: any) => p.id));

        this.materialsList = materials.items ?? materials;
        this.materialsDropdownList = this.materialsList.map((m: any) => ({ id: m.id, itemName: `[${m.material_code || m.id}] ${m.name}` }));
        this.rawMaterialsMaster = (rawMaterials as any)?.body?.data || [];

        this.uoms = (uoms as any)?.body?.data || [];
        this.uomList = this.uoms.map((u: any) => ({ id: u.id, itemName: `${u.name} (${u.unit})` }));

        this.assetsList = assets.items ?? assets;
        this.processesList = processes.items ?? processes;
        this.sopsList = ((sops as any).items ?? sops ?? []).map((d: any) => ({ id: d.id, name: d.title || d.sop_number || d.name }));

        const recipeList = Array.isArray(recipes) ? recipes : (recipes?.data ?? recipes?.rows ?? recipes?.items ?? []);
        this.recipesRaw = recipeList;
        this.recipeList = recipeList.map((r: any) => ({ id: r.id, itemName: `[${r.recipe_code}] ${r.recipe_name}` }));

        if (this.isEdit) {
          this.loadTemplate();
        } else {
          this.form.get('bmr_code')!.setValue(generateDynamicId('BMR'));
          this.addMaterial();
          this.addMaterial();
        }
      }
    });
  }

  loadAllBatches(productIds: any[]) {
    if (!productIds.length) return;
    const token = localStorage.getItem('access_token') || '';
    const headers = { 'x-access-token': token };
    const requests = productIds.map(pid =>
      this.http.get<any>(`${environment.apiURL}company/product-batch/byProductId/${pid}`, { headers })
        .pipe(catchError(() => of([])))
    );
    forkJoin(requests).subscribe(results => {
      const seen = new Set<string>();
      const merged: any[] = [];
      (results as any[][]).forEach(res => {
        const list = Array.isArray(res) ? res : (res as any)?.data ?? [];
        list.forEach((b: any) => {
          const key = b.batch_no ?? b.batchNo ?? b.id;
          if (key && !seen.has(String(key))) {
            seen.add(String(key));
            merged.push({ id: key, itemName: key });
          }
        });
      });
      this.batchList = merged;
    });
  }

  loadBatches(productId: string, callback?: (list: any[]) => void) {
    const token = localStorage.getItem('access_token') || '';
    this.http.get<any>(`${environment.apiURL}company/product-batch/byProductId/${productId}`, {
      headers: { 'x-access-token': token }
    }).subscribe(res => {
      const list = Array.isArray(res) ? res : res?.data ?? [];
      this.batchList = list.map((b: any) => ({
        id: b.batch_no ?? b.batchNo ?? b.id,
        itemName: b.batch_no ?? b.batchNo ?? b.id
      }));
      if (callback) callback(this.batchList);
    });
  }

  autoFillMaterials() {
    const recipe = this.selectedRecipe;
    if (!recipe || !Array.isArray(recipe.raw_materials) || !recipe.raw_materials.length) return;

    const bmrYield = parseFloat(this.form.get('expected_yield')!.value) || 0;
    const recipeYield = parseFloat(recipe.expected_yield) || 1;

    const materialsArray = this.form.get('materials') as FormArray;
    materialsArray.clear();

    recipe.raw_materials.forEach((mat: any) => {
      const materialCode = mat.material_code ?? mat.raw_material_id ?? mat.id;
      const recipeQty = parseFloat(mat.quantity ?? mat.qty ?? 0);
      const scaledQty = bmrYield > 0 ? parseFloat(((recipeQty / recipeYield) * bmrYield).toFixed(4)) : recipeQty;

      // Try to match material by code in our materials list
      const matched = this.materialsList.find(m =>
        m.material_code === materialCode || m.id === materialCode || m.name === materialCode
      );
      const matVal = matched
        ? [{ id: matched.id, itemName: `[${matched.material_code || matched.id}] ${matched.name}` }]
        : (materialCode ? [{ id: materialCode, itemName: materialCode }] : null);

      const uomVal = this.resolveUomValue(mat.uom ?? mat.uom_id, matched, materialCode);

      materialsArray.push(this.createMaterialGroup(matVal, scaledQty, uomVal));
    });

    this.syncMaterialLockState();
    this.snack.open(`${recipe.raw_materials.length} materials auto-filled from recipe`, '', { duration: 2500 });
  }

  private createMaterialGroup(materialValue: any, qtyValue: any, uomValue: any): FormGroup {
    return this.fb.group({
      material_id: [materialValue, Validators.required],
      qty: [qtyValue, [Validators.required, Validators.min(0)]],
      uom: [uomValue]
    });
  }

  private normalizeUomId(value: any): string {
    return String(value ?? '').trim().toLowerCase();
  }

  private formatUomOption(uom: any): { id: any; itemName: string } | null {
    if (!uom) return null;
    if (typeof uom !== 'object') {
      return { id: uom, itemName: String(uom) };
    }
    const label = [uom.name, uom.unit].filter(Boolean).join(' ').trim();
    return {
      id: uom.id ?? uom.uom_id ?? uom.unit ?? uom.name,
      itemName: label || String(uom.id ?? uom.uom_id ?? uom.unit ?? uom.name),
    };
  }

  private findUomByValue(value: any): any | null {
    const normalized = this.normalizeUomId(value);
    if (!normalized) return null;
    return this.uoms.find((u: any) => {
      const candidates = [u.id, u.uom_id, u.unit, u.name];
      return candidates.some(candidate => this.normalizeUomId(candidate) === normalized);
    }) || null;
  }

  private resolveUomValue(uomValue: any, material?: any, materialCode?: any): any[] {
    const directMatch = this.findUomByValue(uomValue);
    if (directMatch) {
      const option = this.formatUomOption(directMatch);
      return option ? [option] : [];
    }

    const normalizedMaterialCode = this.normalizeUomId(materialCode);
    const normalizedMaterialName = this.normalizeUomId(material?.name);
    const normalizedMaterialId = this.normalizeUomId(material?.id);
    const rawMaterialMatch = this.rawMaterialsMaster.find((rm: any) => {
      const candidates = [
        this.normalizeUomId(rm.id),
        this.normalizeUomId(rm.raw_material_id),
        this.normalizeUomId(rm.raw_material_name),
      ];
      return candidates.some(candidate => candidate && (
        candidate === normalizedMaterialCode ||
        candidate === normalizedMaterialName ||
        candidate === normalizedMaterialId
      ));
    });

    const materialUom = material?.uom_info || rawMaterialMatch?.uom_info || material?.uom || null;
    const materialOption = this.formatUomOption(materialUom);
    if (materialOption) return [materialOption];

    if (uomValue) {
      return [{ id: uomValue, itemName: String(uomValue) }];
    }

    return [];
  }

  private syncMaterialLockState(): void {
    const shouldLock = this.isRecipeMaterialsLocked || this.isViewMode;
    this.materials.controls.forEach(control => {
      const group = control as FormGroup;
      ['material_id', 'qty', 'uom'].forEach(field => {
        const ctrl = group.get(field);
        if (!ctrl) return;
        if (shouldLock) {
          ctrl.disable({ emitEvent: false });
        } else {
          ctrl.enable({ emitEvent: false });
        }
      });
    });
  }

  private extractSingleValue(val: any): any {
    if (Array.isArray(val) && val.length > 0) return val[0].id;
    if (val && val.id !== undefined) return val.id;
    return null;
  }

  loadTemplate() {
    this.templateService.getById(Number(this.id)).subscribe(template => {
      const patchForm = () => {
        this.isPatchingTemplate = true;
        const product = this.products.find(p => p.id === template.product_id);
        const productVal = template.product_id
          ? [{ id: template.product_id, itemName: product?.name || String(template.product_id) }]
          : [];

        const uomItem = this.uoms.find(u => u.id === template.uom);
        const uomVal = template.uom
          ? [{ id: template.uom, itemName: uomItem ? `${uomItem.name} (${uomItem.unit})` : String(template.uom) }]
          : [];

        const recipeItem = this.recipeList.find(r => r.id === template.recipe_id);
        const recipeVal = template.recipe_id
          ? [{ id: template.recipe_id, itemName: recipeItem?.itemName || String(template.recipe_id) }]
          : [];

        const batchItem = this.batchList.find(b => b.id === template.batch_no);
        const batchVal = template.batch_no
          ? [{ id: template.batch_no, itemName: batchItem?.itemName || String(template.batch_no) }]
          : [];

        this.form.patchValue({
          bmr_code:       template.bmr_code,
          bmr_name:       template.bmr_name,
          product_id:     productVal,
          batch_no:       batchVal,
          recipe_id:      recipeVal,
          expected_yield: template.expected_yield,
          uom:            uomVal,
          status:         template.status,
          equipments:     template.equipments || [],
          processes:      template.processes || [],
          sops:           template.sops || [],
          remarks:        template.remarks
        });

        if (template.materials && Array.isArray(template.materials)) {
          const materialsArray = this.form.get('materials') as FormArray;
          materialsArray.clear();
          template.materials.forEach((mat: any) => {
            const matItem = this.materialsList.find(m => m.id === mat.material_id);
            const matVal = mat.material_id
              ? [{ id: mat.material_id, itemName: matItem ? `[${matItem.material_code || matItem.id}] ${matItem.name}` : String(mat.material_id) }]
              : [];
            const uomVal2 = this.resolveUomValue(mat.uom, matItem);
            materialsArray.push(this.createMaterialGroup(matVal, mat.qty, uomVal2));
          });
        }

        this.syncMaterialLockState();
        if (this.isViewMode) this.form.disable();
        this.isPatchingTemplate = false;
      };

      // Load batches first so the batch dropdown is populated before patching
      if (template.product_id) {
        this.loadBatches(template.product_id, () => patchForm());
      } else {
        patchForm();
      }
    });
  }

  get materials(): FormArray {
    return this.form.get('materials') as FormArray;
  }

  onMaterialSelect(item: any, index: number) {
    const material = this.materialsList.find((m: any) => m.id === item?.id);
    const materialCode = material?.material_code || item?.itemName || item?.id;
    const uomValue = this.resolveUomValue(material?.uom ?? material?.uom_id, material, materialCode);
    this.materials.at(index).get('uom')?.setValue(uomValue, { emitEvent: false });
  }

  onMaterialDeSelect(index: number) {
    this.materials.at(index).get('uom')?.setValue([], { emitEvent: false });
  }

  addMaterial() {
    this.materials.push(this.createMaterialGroup(null, '', ''));
    this.syncMaterialLockState();
  }

  removeMaterial(index: number) {
    if (this.materials.length > 2) {
      this.materials.removeAt(index);
      this.syncMaterialLockState();
    } else {
      this.snack.open('At least two materials are required', '', { duration: 2000 });
    }
  }

  resetForm() {
    if (this.isEdit) {
      this.loadTemplate();
    } else {
      this.form.reset({
        status: 'Active'
      });
      this.selectedRecipe = null;
      this.materials.clear();
      this.addMaterial();
      this.addMaterial();
      
      // Clear all touched states to remove validation errors
      this.form.markAsUntouched();
      this.form.markAsPristine();
    }
  }

  submit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
      // Mark materials form array controls as touched
      this.materials.controls.forEach(group => {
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
    const raw = this.form.getRawValue();

    const payload: any = {
      ...raw,
      bmr_code: this.form.get('bmr_code')!.value,
      product_id: this.extractSingleValue(raw.product_id),
      batch_no: Array.isArray(raw.batch_no) && raw.batch_no.length ? raw.batch_no[0].id : null,
      recipe_id: Array.isArray(raw.recipe_id) && raw.recipe_id.length ? raw.recipe_id[0].id : null,
      uom: this.extractSingleValue(raw.uom),
      materials: (raw.materials || []).map((mat: any) => ({
        ...mat,
        material_id: this.extractSingleValue(mat.material_id),
        uom: this.extractSingleValue(mat.uom)
      }))
    };

    const req = this.isEdit
      ? this.templateService.update(Number(this.id), payload)
      : this.templateService.create(payload);

    req.subscribe({
      next: (saved: any) => {
        this.snack.open('BMR Template saved successfully', '', { duration: 2000 });
        const targetId = saved?.id || this.id;
        this.router.navigate(['/qms/bmr-templates', targetId]);
      },
      error: (e) => {
        this.snack.open(e.error?.message || 'Error saving template', '', { duration: 3000 });
        this.loading = false;
      }
    });
  }
}
