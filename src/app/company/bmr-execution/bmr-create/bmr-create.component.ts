import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BmrInstanceService } from '../../../service/bmr-instance.service';
import { MbrService } from '../../../service/mbr.service';
import { ApiService } from '../../../service/api.service';
import { generateDynamicId } from '../../../service/utils';

@Component({
  selector: 'app-bmr-create',
  templateUrl: './bmr-create.component.html',
  styleUrls: ['./bmr-create.component.scss'],
})
export class BmrCreateComponent implements OnInit {
  form: FormGroup;
  approvedMbrs: any[] = [];
  loading = false;
  saving = false;
  resolving = false;

  readonly generatedCode = generateDynamicId('BMR');

  displayProduct = '';
  displayRecipe  = '';

  // SOPs extracted from the selected MBR's operations
  attachedSops: { id: string; label: string; meta: string; selected: boolean }[] = [];
  sopDropdownOpen = false;

  constructor(
    private fb: FormBuilder,
    private mbrSvc: MbrService,
    private bmrSvc: BmrInstanceService,
    private api: ApiService,
    private router: Router,
    private snack: MatSnackBar,
  ) {
    this.form = this.fb.group({
      mbr_id:     [null, Validators.required],
      bmr_name:   ['', Validators.required],
      product_id: [{ value: '', disabled: true }],
      recipe_id:  [{ value: '', disabled: true }],
      batch_no:   ['', Validators.required],
      status:     ['active', Validators.required],
      remarks:    [''],
    });
  }

  ngOnInit() {
    this.loading = true;
    this.mbrSvc.list({ status: 'approved', pageSize: 200 }).subscribe({
      next: r => { this.approvedMbrs = r.items; this.loading = false; },
      error: () => { this.loading = false; },
    });
  }

  selectedMbr(): any {
    const id = this.form.get('mbr_id')?.value;
    return this.approvedMbrs.find(m => m.id === +id) || null;
  }

  get selectedSopLabels(): string {
    const selected = this.attachedSops.filter(s => s.selected);
    if (!selected.length) return '';
    return selected.map(s => s.label).join(', ');
  }

  get selectedSopCount(): number {
    return this.attachedSops.filter(s => s.selected).length;
  }

  @HostListener('document:click')
  closeSopDropdown() {
    this.sopDropdownOpen = false;
  }

  toggleSopDropdown() {
    this.sopDropdownOpen = !this.sopDropdownOpen;
  }

  onMbrChange() {
    const m = this.selectedMbr();
    this.attachedSops = [];
    this.sopDropdownOpen = false;

    if (!m) {
      this.form.patchValue({ product_id: '', recipe_id: '', batch_no: '' });
      this.displayProduct = '';
      this.displayRecipe  = '';
      return;
    }

    this.form.patchValue({ product_id: m.product_id || '', recipe_id: m.recipe_id || '', batch_no: m.mbr_code || '' });
    this.displayProduct = '';
    this.displayRecipe  = '';
    this.resolving = true;

    this.mbrSvc.getById(m.id).subscribe({
      next: detail => {
        console.log('[BMR-Create] MBR detail operations:', detail?.operations);
        this.displayProduct = this.resolveProductName(detail);
        this.displayRecipe  = this.resolveRecipeName(detail);
        this.extractSopsFromMbr(detail);

        const recipeId = detail?.recipe_id ?? detail?.recipeId;
        if (recipeId && (!this.displayProduct || !this.displayRecipe)) {
          this.api.getFromRoot<any>(`sfg/${recipeId}`).subscribe({
            next: res => {
              const recipe = res?.data ?? res;
              if (!recipe) { this.resolving = false; return; }
              if (!this.displayRecipe) this.displayRecipe = this.formatRecipe(recipe);
              if (!this.displayProduct) this.displayProduct = this.resolveRecipeProductName(recipe);
              this.resolving = false;
            },
            error: () => { this.resolving = false; },
          });
        } else {
          this.resolving = false;
        }
      },
      error: () => { this.resolving = false; },
    });
  }

  private extractSopsFromMbr(detail: any): void {
    const seen = new Set<string>();
    const sops: { id: string; label: string; meta: string; selected: boolean }[] = [];

    const operations = detail?.operations ?? [];
    for (const op of operations) {
      // SOP nodes are stored as top-level operations with sopId in config_json
      const opConfig = this.parseConfig(op?.config_json ?? op?.config ?? op?.configJson ?? {});
      if (opConfig?.sopId) {
        const id = String(opConfig.sopId);
        if (!seen.has(id)) {
          seen.add(id);
          sops.push({
            id,
            label: opConfig.sopName || opConfig.sopTitle || id,
            meta:  opConfig.sopMeta || opConfig.sopNumber || '',
            selected: true,
          });
        }
      }

      // Also check nested steps/nodes in case the backend nests them
      const steps = op?.steps ?? op?.nodes ?? [];
      for (const step of steps) {
        const stepConfig = this.parseConfig(step?.config_json ?? step?.config ?? step?.configJson ?? {});
        if (stepConfig?.sopId) {
          const id = String(stepConfig.sopId);
          if (!seen.has(id)) {
            seen.add(id);
            sops.push({
              id,
              label: stepConfig.sopName || stepConfig.sopTitle || id,
              meta:  stepConfig.sopMeta || stepConfig.sopNumber || '',
              selected: true,
            });
          }
        }
      }
    }

    this.attachedSops = sops;
  }

  private parseConfig(config: any): any {
    if (typeof config === 'string') {
      try { return JSON.parse(config); } catch { return {}; }
    }
    return config && typeof config === 'object' ? config : {};
  }

  private resolveProductName(source: any): string {
    const name = source?.product_name ?? source?.productName ??
      (typeof source?.product === 'string' ? source.product : undefined) ??
      source?.product?.name ?? source?.product?.product_name ?? source?.product?.productName ?? '';
    return name ? String(name) : '';
  }

  private resolveRecipeName(source: any): string {
    const name = source?.recipe_name ?? source?.recipeName ??
      source?.recipe?.recipe_name ?? source?.recipe?.name ?? '';
    const code = source?.recipe_code ?? source?.recipeCode ?? source?.recipe?.recipe_code ?? '';
    if (name) return code ? `[${code}] ${name}` : String(name);
    return '';
  }

  private resolveRecipeProductName(recipe: any): string {
    if (typeof recipe?.product === 'string' && recipe.product.trim()) return recipe.product.trim();
    return this.resolveProductName(recipe);
  }

  private formatRecipe(recipe: any): string {
    const code = recipe.recipe_code ? `[${recipe.recipe_code}] ` : '';
    return `${code}${recipe.recipe_name || recipe.name || recipe.title || ''}`.trim();
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    const v = this.form.getRawValue();
    const selectedSopIds = this.attachedSops.filter(s => s.selected).map(s => s.id);

    this.bmrSvc.createFromMbr({
      mbr_id:     parseInt(v.mbr_id, 10),
      bmr_name:   v.bmr_name,
      batch_no:   v.batch_no,
      product_id: v.product_id || undefined,
      recipe_id:  v.recipe_id  || undefined,
      status:     v.status,
      sop_ids:    selectedSopIds,
      remarks:    v.remarks || '',
    } as any).subscribe({
      next: (res: any) => {
        this.snack.open('BMR created', '', { duration: 2500 });
        this.router.navigate(['/qms/bmr-execution', res.id]);
      },
      error: (e: any) => {
        this.snack.open(e.error?.message || 'Create failed', '', { duration: 3500 });
        this.saving = false;
      },
    });
  }

  cancel() { this.router.navigate(['/qms/bmr-execution']); }
}
