import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MbrService } from '../../../service/mbr.service';
import { AuthService } from '../../../service/auth.service';
import { ApiService } from '../../../service/api.service';

@Component({
  selector: 'app-mbr-detail',
  templateUrl: './mbr-detail.component.html',
  styleUrls: ['./mbr-detail.component.scss'],
})
export class MbrDetailComponent implements OnInit {
  mbr: any = null;
  loading = true;
  actioning = false;

  // Which operation's steps are expanded in the viewer
  expandedOpId: number | null = null;

  // Approval comments dialog
  showApprovalDialog = false;
  approvalAction: 'approve' | 'reject' | null = null;
  approvalComments = '';
  displayRecipe = '';
  displayProduct = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private mbrSvc: MbrService,
    public auth: AuthService,
    private snack: MatSnackBar,
    private api: ApiService,
  ) {}

  ngOnInit() {
    const id = parseInt(this.route.snapshot.paramMap.get('id')!, 10);
    this.load(id);
  }

  load(id: number) {
    this.loading = true;
    this.mbrSvc.getById(id).subscribe({
      next: data => {
        this.mbr = data;
        this.resolveRecipeAndProduct();
        this.loading = false;
      },
      error: ()  => { this.snack.open('Failed to load MBR', '', { duration: 3000 }); this.loading = false; },
    });
  }

  private resolveRecipeAndProduct(): void {
    const overviewConfig = this.getBmrOverviewConfig();
    this.displayRecipe = this.resolveRecipeName(this.mbr, overviewConfig);
    this.displayProduct = this.resolveProductName(this.mbr, overviewConfig);

    const recipeId = this.mbr?.recipe_id ?? this.mbr?.recipeId ?? overviewConfig?.['recipeId'];
    if (!recipeId && this.mbr?.id) {
      this.mbrSvc.getProcessBuilder(this.mbr.id).subscribe({
        next: res => {
          const config = this.getBmrOverviewConfig(res?.operations ?? []);
          this.displayRecipe = this.displayRecipe || this.resolveRecipeName(res, config);
          this.displayProduct = this.displayProduct || this.resolveProductName(res, config);
          const processRecipeId = res?.recipe_id ?? res?.recipeId ?? config?.['recipeId'];
          if (processRecipeId && !this.displayProduct) {
            this.resolveProductFromRecipe(processRecipeId);
          }
        },
      });
      return;
    }

    if (!recipeId) return;
    this.resolveProductFromRecipe(recipeId);
  }

  private resolveProductFromRecipe(recipeId: any): void {
    this.api.getFromRoot<any>(`sfg/${recipeId}`).subscribe({
      next: res => {
        const recipe = res?.data ?? res;
        if (!recipe) return;
        this.displayRecipe = this.formatRecipe(recipe) || this.displayRecipe;
        this.displayProduct = this.resolveRecipeProductName(recipe) || this.displayProduct;
      },
    });
  }

  private getBmrOverviewConfig(operations = this.mbr?.operations ?? []): Record<string, any> {
    const operation = operations.find((op: any) =>
      String(op.operation_name ?? op.name ?? '').trim().toLowerCase() === 'bmr overview'
    );
    const rawConfig = operation?.config_json ?? operation?.configJson ?? operation?.config ?? {};
    if (typeof rawConfig === 'string') {
      try { return JSON.parse(rawConfig); } catch { return {}; }
    }
    return rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  }

  private resolveRecipeName(source: any, config: Record<string, any>): string {
    const recipeName = source?.recipe_name ?? source?.recipeName ?? source?.recipe?.recipe_name ??
      source?.recipe?.recipeName ?? source?.recipe?.name ?? config?.['recipeName'] ?? '';
    const recipeCode = source?.recipe_code ?? source?.recipeCode ?? source?.recipe?.recipe_code ??
      source?.recipe?.recipeCode ?? config?.['recipeCode'] ?? '';
    const recipeId = source?.recipe_id ?? source?.recipeId ?? config?.['recipeId'] ?? '';
    if (recipeName) return recipeCode ? `[${recipeCode}] ${recipeName}` : String(recipeName);
    return recipeId ? String(recipeId) : '';
  }

  private resolveProductName(source: any, config: Record<string, any>): string {
    const productName = source?.product_name ?? source?.productName ??
      (typeof source?.product === 'string' ? source.product : undefined) ??
      source?.product?.name ?? source?.product?.product_name ?? source?.product?.productName ??
      source?.recipeProductName ?? config?.['recipeProductName'] ?? config?.['productName'] ?? '';
    const productId = source?.product_id ?? source?.productId ?? source?.product?.id ??
      source?.product?.product_id ?? source?.recipeProductId ?? config?.['recipeProductId'] ??
      config?.['productId'] ?? '';
    return productName ? String(productName) : (productId ? String(productId) : '');
  }

  private resolveRecipeProductName(recipe: any): string {
    if (typeof recipe?.product === 'string' && recipe.product.trim()) {
      return recipe.product.trim();
    }
    return this.resolveProductName(recipe, {});
  }

  private formatRecipe(recipe: any): string {
    const code = recipe.recipe_code ? `[${recipe.recipe_code}] ` : '';
    return `${code}${recipe.recipe_name || recipe.name || recipe.title || recipe.id || ''}`.trim();
  }

  openProcessBuilder() {
    this.router.navigate(['/process-builder'], { queryParams: { mbrId: this.mbr.id } });
  }

  edit() {
    this.openProcessBuilder();
  }

  toggleOp(opId: number) {
    this.expandedOpId = this.expandedOpId === opId ? null : opId;
  }

  submitForApproval() {
    this.actioning = true;
    this.mbrSvc.submitForApproval(this.mbr.id).subscribe({
      next: res => { this.mbr = res; this.actioning = false; this.snack.open('Submitted for approval', '', { duration: 2500 }); },
      error: e  => { this.snack.open(e.error?.message || 'Failed', '', { duration: 3000 }); this.actioning = false; },
    });
  }

  openApprovalDialog(action: 'approve' | 'reject') {
    this.approvalAction = action;
    this.approvalComments = '';
    this.showApprovalDialog = true;
  }

  closeApprovalDialog() {
    this.showApprovalDialog = false;
    this.approvalAction = null;
  }

  confirmApproval() {
    if (!this.approvalAction) return;
    this.actioning = true;
    this.showApprovalDialog = false;

    const req = this.approvalAction === 'approve'
      ? this.mbrSvc.approve(this.mbr.id, this.approvalComments)
      : this.mbrSvc.reject(this.mbr.id, this.approvalComments);

    req.subscribe({
      next: res => {
        this.mbr = res;
        this.actioning = false;
        this.snack.open(this.approvalAction === 'approve' ? 'MBR approved' : 'MBR rejected', '', { duration: 2500 });
      },
      error: e  => { this.snack.open(e.error?.message || 'Failed', '', { duration: 3000 }); this.actioning = false; },
    });
  }

  cloneVersion() {
    if (!confirm('Clone this MBR into a new version?')) return;
    this.actioning = true;
    this.mbrSvc.cloneVersion(this.mbr.id).subscribe({
      next: res => {
        this.actioning = false;
        this.snack.open(`Cloned as ${res.mbr_code}`, '', { duration: 3000 });
        this.router.navigate(['/qms/mbr', res.id]);
      },
      error: e  => { this.snack.open(e.error?.message || 'Clone failed', '', { duration: 3000 }); this.actioning = false; },
    });
  }

  back() { this.router.navigate(['/qms/mbr']); }

  statusClass(s: string) {
    const map: Record<string, string> = {
      draft: 'badge-secondary',
      under_review: 'badge-warning',
      approved: 'badge-success',
      obsolete: 'badge-danger',
    };
    return map[s] || 'badge-secondary';
  }

  stepTypeIcon(t: string): string {
    const map: Record<string, string> = {
      form: 'dynamic_form', checklist: 'checklist', table: 'table_chart',
      measurement: 'straighten', calculation: 'calculate', signature: 'draw',
      approval: 'verified', attachment: 'attach_file', comment: 'comment',
      instruction: 'info',
    };
    return map[t] || 'article';
  }

  get sortedOperations() {
    const uniqueBySequenceAndName = new Map<string, any>();

    for (const op of (this.mbr?.operations || [])) {
      const key = `${op.sequence_no ?? ''}|${String(op.operation_name ?? op.name ?? '').trim().toLowerCase()}`;
      const existing = uniqueBySequenceAndName.get(key);
      if (!existing || (op.steps || []).length > (existing.steps || []).length || Number(op.id) > Number(existing.id)) {
        uniqueBySequenceAndName.set(key, op);
      }
    }

    return Array.from(uniqueBySequenceAndName.values()).sort((a: any, b: any) => a.sequence_no - b.sequence_no);
  }

  sortedSteps(op: any) {
    return (op?.steps || []).slice().sort((a: any, b: any) => a.sequence_no - b.sequence_no);
  }
}
