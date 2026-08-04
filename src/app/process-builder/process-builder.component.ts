import { Component, OnDestroy, OnInit, HostListener } from '@angular/core';
import { Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { ProcessBuilderService, ContextMenuState } from './services/process-builder.service';
import { MasterDataService, MasterItem } from './services/master-data.service';
import { ValidationService } from './services/validation.service';
import { ProcessFlow, ValidationResult } from './models/process-flow.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ApiService } from '../service/api.service';

@Component({
  selector: 'app-process-builder',
  templateUrl: './process-builder.component.html',
  styleUrls: ['./process-builder.component.scss'],
})
export class ProcessBuilderComponent implements OnInit, OnDestroy {
  flow!: ProcessFlow;
  validationResult: ValidationResult | null = null;
  showValidation = false;

  canUndo = false;
  canRedo = false;

  private subs = new Subscription();
  private currentMbrId: number | null = null;

  saving = false;
  mbrMode = false;
  mbrTitle = '';
  mbrStatus = '';
  mbrEffectiveFrom = '';
  mbrEffectiveTo = '';

  // ─── Save dialog ─────────────────────────────────────────────────────────
  showSaveDialog = false;
  dlgTitle = '';
  dlgEffectiveFrom = '';
  dlgEffectiveTo = '';

  // Context menu state (rendered at root level to escape canvas transform)
  ctxMenu: ContextMenuState | null = null;
  ctxShowRoleOverlay = false;
  ctxRoles: MasterItem[] = [];
  ctxLoadingRoles = false;
  ctxRoleSearch = '';
  ctxShowRecipeOverlay = false;
  ctxRecipes: any[] = [];
  ctxLoadingRecipes = false;
  ctxRecipeSearch = '';
  ctxShowProductOverlay = false;
  ctxProducts: any[] = [];
  ctxLoadingProducts = false;
  ctxProductSearch = '';
  ctxShowSopOverlay = false;
  ctxSops: MasterItem[] = [];
  ctxLoadingSops = false;
  ctxSopSearch = '';

  constructor(
    public svc: ProcessBuilderService,
    private masterData: MasterDataService,
    private validationSvc: ValidationService,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
  ) {}

  ngOnInit(): void {
    this.subs.add(this.svc.flow.subscribe(f => this.flow = f));
    this.subs.add(this.svc.canUndo.subscribe(can => this.canUndo = can));
    this.subs.add(this.svc.canRedo.subscribe(can => this.canRedo = can));
    this.subs.add(this.svc.contextMenu.subscribe(state => {
      this.ctxMenu = state;
      if (!state) {
        this.ctxShowRoleOverlay = false;
        this.ctxShowRecipeOverlay = false;
        this.ctxShowProductOverlay = false;
        this.ctxShowSopOverlay = false;
        this.ctxRoleSearch = '';
        this.ctxRecipeSearch = '';
        this.ctxProductSearch = '';
        this.ctxSopSearch = '';
      }
    }));

    this.subs.add(this.route.queryParams.subscribe(params => {
      const mbrId = params['mbrId'] ? parseInt(params['mbrId'], 10) : null;
      if (mbrId && mbrId !== this.currentMbrId) {
        this.currentMbrId = mbrId;
        this.mbrMode = true;
        this.subs.add(this.svc.loadMbrProcessBuilder(mbrId).subscribe({
          next: () => {
            this.mbrTitle  = this.svc.mbrTitle;
            this.mbrStatus = this.svc.mbrStatus;
            this.mbrEffectiveFrom = this.svc.mbrEffectiveFrom;
            this.mbrEffectiveTo = this.svc.mbrEffectiveTo;
          },
          error: () => this.snackBar.open('Failed to load MBR.', 'Dismiss', { duration: 4000 }),
        }));
      } else if (!mbrId && (!this.mbrMode || this.currentMbrId !== null || !this.svc.isMbrBuilderMode())) {
        this.currentMbrId = null;
        this.mbrMode = true;
        this.svc.startNewMbrProcessBuilder();
        this.mbrTitle = this.svc.mbrTitle;
        this.mbrStatus = this.svc.mbrStatus;
        this.mbrEffectiveFrom = this.svc.mbrEffectiveFrom;
        this.mbrEffectiveTo = this.svc.mbrEffectiveTo;
      }
    }));
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }

  private isEditableTarget(target: EventTarget | null): boolean {
    return target instanceof HTMLElement &&
      !!target.closest('input, textarea, button, select, [contenteditable="true"], .mat-mdc-form-field');
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    if (this.isEditableTarget(e.target)) return;
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        this.undo();
      } else if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        this.redo();
      }
    }
  }

  updateName(e: Event): void {
    this.svc.updateProcessName((e.target as HTMLInputElement).value);
  }

  updateMbrTitle(e: Event): void {
    const title = (e.target as HTMLInputElement).value.trim();
    this.mbrTitle = title;
    this.svc.mbrTitle = title;
  }

  updateMbrEffectiveFrom(e: Event): void {
    this.mbrEffectiveFrom = (e.target as HTMLInputElement).value;
    this.svc.mbrEffectiveFrom = this.mbrEffectiveFrom;
  }

  updateMbrEffectiveTo(e: Event): void {
    this.mbrEffectiveTo = (e.target as HTMLInputElement).value;
    this.svc.mbrEffectiveTo = this.mbrEffectiveTo;
  }

  undo(): void { this.svc.undo(); }
  redo(): void { this.svc.redo(); }

  // ─── Context menu actions ────────────────────────────────────────────────
  get ctxNode() {
    if (!this.ctxMenu) return null;
    return this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId) ?? null;
  }

  get ctxFilteredRoles(): MasterItem[] {
    const q = this.ctxRoleSearch.toLowerCase();
    return q ? this.ctxRoles.filter(r => r.label.toLowerCase().includes(q)) : this.ctxRoles;
  }

  get ctxCanAssignRecipe(): boolean {
    return this.ctxNode?.label?.trim().toLowerCase() === 'bmr overview';
  }

  get ctxCanAssignProduct(): boolean {
    return this.ctxNode?.label?.trim().toLowerCase() === 'bmr overview';
  }

  get ctxCanAttachSop(): boolean {
    return this.ctxNode?.type === 'process';
  }

  get ctxCanDelete(): boolean {
    return !this.svc.isBmrOverviewNode(this.ctxNode);
  }

  get ctxFilteredRecipes(): any[] {
    const q = this.ctxRecipeSearch.trim().toLowerCase();
    return q
      ? this.ctxRecipes.filter(recipe =>
          this.recipeDisplayName(recipe).toLowerCase().includes(q) ||
          String(recipe.recipe_code ?? '').toLowerCase().includes(q) ||
          String(recipe.recipe_name ?? '').toLowerCase().includes(q)
        )
      : this.ctxRecipes;
  }

  get ctxFilteredProducts(): any[] {
    const q = this.ctxProductSearch.trim().toLowerCase();
    return q
      ? this.ctxProducts.filter(product =>
          this.productDisplayName(product).toLowerCase().includes(q) ||
          String(product.product_id ?? '').toLowerCase().includes(q) ||
          String(product.name ?? '').toLowerCase().includes(q) ||
          String(product.product_name ?? '').toLowerCase().includes(q)
        )
      : this.ctxProducts;
  }

  get ctxFilteredSops(): MasterItem[] {
    const q = this.ctxSopSearch.trim().toLowerCase();
    return q
      ? this.ctxSops.filter(sop =>
          sop.label.toLowerCase().includes(q) ||
          String(sop.meta ?? '').toLowerCase().includes(q)
        )
      : this.ctxSops;
  }

  ctxConfigure(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) this.svc.selectNode(this.ctxMenu.nodeId);
    this.svc.closeContextMenu();
  }

  ctxDuplicate(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) this.svc.duplicateNode(this.ctxMenu.nodeId);
    this.svc.closeContextMenu();
  }

  ctxDelete(e: MouseEvent): void {
    e.stopPropagation();
    if (!this.ctxCanDelete) return;
    if (this.ctxMenu) this.svc.deleteNode(this.ctxMenu.nodeId);
    this.svc.closeContextMenu();
  }

  ctxAssignRole(e: MouseEvent): void {
    e.stopPropagation();
    this.ctxShowRoleOverlay = true;
    this.ctxShowRecipeOverlay = false;
    this.ctxShowProductOverlay = false;
    this.ctxShowSopOverlay = false;
    if (this.ctxRoles.length === 0) {
      this.ctxLoadingRoles = true;
      this.subs.add(
        this.masterData.getRoles().subscribe({
          next: list => { this.ctxRoles = list; this.ctxLoadingRoles = false; },
          error: () => { this.ctxLoadingRoles = false; },
        })
      );
    }
  }

  ctxSelectRole(role: MasterItem): void {
    if (this.ctxMenu) this.svc.assignNodeRole(this.ctxMenu.nodeId, { id: role.id, name: role.label });
    this.svc.closeContextMenu();
  }

  ctxClearRole(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) this.svc.assignNodeRole(this.ctxMenu.nodeId, null);
    this.svc.closeContextMenu();
  }

  ctxAssignRecipe(e: MouseEvent): void {
    e.stopPropagation();
    this.ctxShowRecipeOverlay = true;
    this.ctxShowRoleOverlay = false;
    this.ctxShowProductOverlay = false;
    this.ctxShowSopOverlay = false;
    if (this.ctxRecipes.length === 0) {
      this.ctxLoadingRecipes = true;
      this.subs.add(
        this.api.getFromRoot<any>('sfg/listing/all').subscribe({
          next: res => {
            const list = Array.isArray(res) ? res : (res?.data ?? res?.rows ?? res?.items ?? []);
            this.ctxRecipes = list.map((recipe: any) => ({
              ...recipe,
              displayName: this.recipeDisplayName(recipe),
            }));
            this.ctxLoadingRecipes = false;
          },
          error: () => { this.ctxLoadingRecipes = false; },
        })
      );
    }
  }

  ctxSelectRecipe(recipe: any): void {
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        this.svc.updateNodeConfig(node.id, {
          ...node.config,
          recipeId: recipe.id,
          recipeCode: recipe.recipe_code ?? '',
          recipeName: recipe.recipe_name ?? '',
          recipeProductId: this.recipeProductId(recipe),
          recipeProductName: this.recipeProductName(recipe),
        });
      }
    }
    this.svc.closeContextMenu();
  }

  ctxClearRecipe(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        const { recipeId, recipeCode, recipeName, recipeProductId, recipeProductName, ...rest } = node.config;
        this.svc.updateNodeConfig(node.id, rest);
      }
    }
    this.svc.closeContextMenu();
  }

  recipeDisplayName(recipe: any): string {
    const code = recipe.recipe_code ? `[${recipe.recipe_code}] ` : '';
    return `${code}${recipe.recipe_name || recipe.name || recipe.title || recipe.id || 'Recipe'}`;
  }

  recipeProductId(recipe: any): any {
    return recipe.product_id ?? recipe.productId ?? recipe.product?.id ?? recipe.product?.product_id ?? null;
  }

  recipeProductName(recipe: any): string {
    return String(
      recipe.product_name ??
      recipe.productName ??
      recipe.product?.name ??
      recipe.product?.product_name ??
      recipe.product?.productName ??
      this.recipeProductId(recipe) ??
      ''
    );
  }

  ctxAssignProduct(e: MouseEvent): void {
    e.stopPropagation();
    this.ctxShowProductOverlay = true;
    this.ctxShowRoleOverlay = false;
    this.ctxShowRecipeOverlay = false;
    this.ctxShowSopOverlay = false;
    if (this.ctxProducts.length === 0) {
      this.ctxLoadingProducts = true;
      this.subs.add(
        this.api.getFromRoot<any>('company/product/esign').subscribe({
          next: res => {
            const list = Array.isArray(res) ? res : (res?.data ?? res?.rows ?? res?.items ?? []);
            this.ctxProducts = list.map((product: any) => ({
              ...product,
              resolvedId: product.id ?? product.product_id,
              displayName: this.productDisplayName(product),
            }));
            this.ctxLoadingProducts = false;
          },
          error: () => { this.ctxLoadingProducts = false; },
        })
      );
    }
  }

  ctxSelectProduct(product: any): void {
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        this.svc.updateNodeConfig(node.id, {
          ...node.config,
          productId: product.resolvedId ?? product.id ?? product.product_id,
          productName: this.productDisplayName(product),
        });
      }
    }
    this.svc.closeContextMenu();
  }

  ctxClearProduct(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        const { productId, productName, ...rest } = node.config;
        this.svc.updateNodeConfig(node.id, rest);
      }
    }
    this.svc.closeContextMenu();
  }

  productDisplayName(product: any): string {
    return String(product.name || product.product_name || product.productName || product.sku || product.product_id || product.id || 'Product');
  }

  ctxAttachSop(e: MouseEvent): void {
    e.stopPropagation();
    this.ctxShowSopOverlay = true;
    this.ctxShowRoleOverlay = false;
    this.ctxShowRecipeOverlay = false;
    this.ctxShowProductOverlay = false;
    if (this.ctxSops.length === 0) {
      this.ctxLoadingSops = true;
      this.subs.add(
        this.masterData.getSops().subscribe({
          next: list => { this.ctxSops = list; this.ctxLoadingSops = false; },
          error: () => { this.ctxLoadingSops = false; },
        })
      );
    }
  }

  ctxSelectSop(sop: MasterItem): void {
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        this.svc.updateNodeConfig(node.id, {
          ...node.config,
          sopId: sop.id,
          sopName: sop.label,
          sopMeta: sop.meta ?? '',
        });
      }
    }
    this.svc.closeContextMenu();
  }

  ctxClearSop(e: MouseEvent): void {
    e.stopPropagation();
    if (this.ctxMenu) {
      const node = this.flow?.nodes.find(n => n.id === this.ctxMenu!.nodeId);
      if (node) {
        const { sopId, sopName, sopMeta, ...rest } = node.config;
        this.svc.updateNodeConfig(node.id, rest);
      }
    }
    this.svc.closeContextMenu();
  }

  @HostListener('document:click')
  @HostListener('document:contextmenu')
  onDocumentClickForCtx(): void {
    if (this.ctxMenu) this.svc.closeContextMenu();
  }

  validate(): void {
    this.validationResult = this.validationSvc.validate(this.flow);
    this.showValidation = true;
  }

  exportJson(): void {
    const json = this.svc.exportJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${this.flow.name.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  importJson(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      this.svc.importJson(ev.target?.result as string);
      this.snackBar.open('Process flow imported.', 'OK', { duration: 2500 });
    };
    reader.readAsText(file);
    (e.target as HTMLInputElement).value = '';
  }

  closeValidation(): void { this.showValidation = false; }

  // Opens the save dialog, seeding inputs from current values
  openSaveDialog(): void {
    if (!this.mbrMode) {
      // Non-MBR mode: validate + save directly
      this.validationResult = this.validationSvc.validate(this.flow);
      if (!this.validationResult.valid) {
        this.showValidation = true;
        this.snackBar.open('Resolve validation issues before saving.', 'Dismiss', { duration: 3500 });
        return;
      }
      this.doSave();
      return;
    }
    // Seed dialog fields from current state
    this.dlgTitle         = this.mbrTitle;
    this.dlgEffectiveFrom = this.mbrEffectiveFrom;
    this.dlgEffectiveTo   = this.mbrEffectiveTo;
    this.showSaveDialog   = true;
  }

  closeSaveDialog(): void {
    this.showSaveDialog = false;
  }

  confirmSave(): void {
    if (!this.dlgTitle.trim()) {
      this.snackBar.open('Enter MBR name before saving.', 'Dismiss', { duration: 3500 });
      return;
    }
    // Write dialog values back to service
    this.mbrTitle         = this.dlgTitle.trim();
    this.mbrEffectiveFrom = this.dlgEffectiveFrom;
    this.mbrEffectiveTo   = this.dlgEffectiveTo;
    this.svc.mbrTitle         = this.mbrTitle;
    this.svc.mbrEffectiveFrom = this.mbrEffectiveFrom;
    this.svc.mbrEffectiveTo   = this.mbrEffectiveTo;

    this.validationResult = this.validationSvc.validate(this.flow);
    if (!this.validationResult.valid) {
      this.showValidation  = true;
      this.showSaveDialog  = false;
      this.snackBar.open('Resolve validation issues before saving.', 'Dismiss', { duration: 3500 });
      return;
    }

    this.showSaveDialog = false;
    this.doSave();
  }

  private doSave(): void {
    this.saving = true;
    this.svc.saveToApi().subscribe({
      next: () => {
        this.snackBar.open('Process flow saved.', 'OK', { duration: 3000 });
        this.saving = false;
        this.router.navigate(['/qms/mbr']);
      },
      error: () => {
        this.snackBar.open('Save failed. Check connection.', 'Dismiss', { duration: 4000 });
        this.saving = false;
      },
    });
  }

  back() {
    this.router.navigate(['/qms/mbr']);
  }
}
