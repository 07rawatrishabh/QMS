import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ProcessBuilderService } from '../../services/process-builder.service';
import { MasterDataService, MasterItem } from '../../services/master-data.service';
import { ProcessNode } from '../../models/process-flow.model';
import { NODE_TYPE_LABELS } from '../../models/node-type.enum';
import { MbrService } from '../../../service/mbr.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-pb-config-panel',
  templateUrl: './config-panel.component.html',
  styleUrls: ['./config-panel.component.scss'],
})
export class ConfigPanelComponent implements OnInit, OnDestroy {
  node: ProcessNode | null = null;
  form!: FormGroup;

  readonly NODE_TYPE_LABELS = NODE_TYPE_LABELS;

  // Master data lists loaded from API
  materials: MasterItem[] = [];
  assets: MasterItem[] = [];
  roles: MasterItem[] = [];
  sops: MasterItem[] = [];

  loadingMaterials = false;
  loadingAssets = false;
  loadingRoles = false;
  loadingSops = false;

  // ── MBR step editor state ────────────────────────────────────────────────
  mbrSteps: any[] = [];
  loadingSteps = false;
  showAddStep = false;
  editingStep: any = null;
  savingStep = false;

  readonly STEP_TYPES = [
    'form', 'checklist', 'table', 'measurement',
    'calculation', 'signature', 'approval', 'attachment', 'comment', 'instruction',
  ];

  stepForm!: FormGroup;

  private subs = new Subscription();

  constructor(
    private svc: ProcessBuilderService,
    private masterData: MasterDataService,
    private fb: FormBuilder,
    private mbrSvc: MbrService,
    private snack: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.svc.selectedNodeId.subscribe(id => {
        const flow = this.svc.getFlow();
        this.node = id ? (flow.nodes.find(n => n.id === id) ?? null) : null;
        if (this.node) {
          this.buildForm(this.node);
          this.loadMasterDataForNode(this.node);
          if (this.svc.mbrId) {
            this.loadMbrSteps(this.node);
          }
        } else {
          this.mbrSteps = [];
          this.showAddStep = false;
          this.editingStep = null;
        }
      })
    );
    // Keep node reference fresh (role assignments, label edits) without rebuilding the form
    this.subs.add(
      this.svc.flow.subscribe(flow => {
        const currentId = this.node?.id;
        if (currentId) {
          this.node = flow.nodes.find(n => n.id === currentId) ?? null;
        }
      })
    );
  }

  ngOnDestroy(): void { this.subs.unsubscribe(); }

  // ── MBR step editor ──────────────────────────────────────────────────────

  get isMbrMode(): boolean { return this.svc.isMbrBuilderMode(); }

  get selectedOperationId(): number | null {
    if (!this.node) return null;
    return this.node.config?.['mbrOperationId'] ?? null;
  }

  loadMbrSteps(node: ProcessNode) {
    const opId = node.config?.['mbrOperationId'];
    if (!opId) return;
    this.loadingSteps = true;
    this.mbrSvc.listSteps(opId).subscribe({
      next: steps => { this.mbrSteps = steps; this.loadingSteps = false; },
      error: ()    => { this.loadingSteps = false; },
    });
  }

  openAddStep() {
    this.editingStep = null;
    this.stepForm = this.fb.group({
      step_name:    ['', Validators.required],
      step_type:    ['form', Validators.required],
      is_mandatory: [true],
      allow_skip:   [false],
      instructions: [''],
    });
    this.showAddStep = true;
  }

  openEditStep(step: any) {
    this.editingStep = step;
    this.stepForm = this.fb.group({
      step_name:    [step.step_name, Validators.required],
      step_type:    [step.step_type, Validators.required],
      is_mandatory: [step.is_mandatory],
      allow_skip:   [step.allow_skip],
      instructions: [step.instructions || ''],
    });
    this.showAddStep = true;
  }

  cancelStepEdit() {
    this.showAddStep = false;
    this.editingStep = null;
  }

  saveStep() {
    if (this.stepForm.invalid) { this.stepForm.markAllAsTouched(); return; }
    const opId = this.selectedOperationId;
    if (!opId) return;

    this.savingStep = true;
    const payload = this.stepForm.getRawValue();

    const req = this.editingStep
      ? this.mbrSvc.updateStep(opId, this.editingStep.id, payload)
      : this.mbrSvc.createStep(opId, payload);

    req.subscribe({
      next: () => {
        this.savingStep = false;
        this.showAddStep = false;
        this.editingStep = null;
        this.snack.open('Step saved', '', { duration: 2000 });
        if (this.node) this.loadMbrSteps(this.node);
      },
      error: e => {
        this.savingStep = false;
        this.snack.open(e.error?.message || 'Save failed', '', { duration: 3000 });
      },
    });
  }

  deleteStep(step: any) {
    if (!confirm(`Delete step "${step.step_name}"?`)) return;
    const opId = this.selectedOperationId;
    if (!opId) return;
    this.mbrSvc.deleteStep(opId, step.id).subscribe({
      next: () => {
        this.snack.open('Step deleted', '', { duration: 2000 });
        if (this.node) this.loadMbrSteps(this.node);
      },
      error: e => this.snack.open(e.error?.message || 'Delete failed', '', { duration: 3000 }),
    });
  }

  stepTypeIcon(t: string): string {
    const map: Record<string, string> = {
      form: 'dynamic_form', checklist: 'checklist', table: 'table_chart',
      measurement: 'straighten', calculation: 'calculate', signature: 'draw',
      approval: 'verified', attachment: 'attach_file', comment: 'comment', instruction: 'info',
    };
    return map[t] || 'article';
  }

  private loadMasterDataForNode(node: ProcessNode): void {
    const type = node.type;

    if ((type === 'matcheck' || type === 'matreturn') && this.materials.length === 0) {
      this.loadingMaterials = true;
      this.subs.add(
        this.masterData.getMaterials().subscribe({
          next: list => { this.materials = list; this.loadingMaterials = false; },
          error: () => { this.loadingMaterials = false; },
        })
      );
    }

    if (type === 'equipment' && this.assets.length === 0) {
      this.loadingAssets = true;
      this.subs.add(
        this.masterData.getAssets().subscribe({
          next: list => { this.assets = list; this.loadingAssets = false; },
          error: () => { this.loadingAssets = false; },
        })
      );
    }

    if (type === 'instruction' && this.roles.length === 0) {
      this.loadingRoles = true;
      this.subs.add(
        this.masterData.getRoles().subscribe({
          next: list => { this.roles = list; this.loadingRoles = false; },
          error: () => { this.loadingRoles = false; },
        })
      );
    }

    if (type === 'sop' && this.sops.length === 0) {
      this.loadingSops = true;
      this.subs.add(
        this.masterData.getSops().subscribe({
          next: list => { this.sops = list; this.loadingSops = false; },
          error: () => { this.loadingSops = false; },
        })
      );
    }
  }

  private buildForm(node: ProcessNode): void {
    const c = node.config;
    switch (node.type) {

      case 'instruction':
        this.form = this.fb.group({
          title:       [c['title'] ?? ''],
          description: [c['description'] ?? ''],
          roleId:      [c['roleId'] ?? null],
          roleName:    [c['roleName'] ?? ''],
          critical:    [c['critical'] ?? false],
        });
        break;

      case 'measure':
        this.form = this.fb.group({
          paramName:   [c['paramName'] ?? ''],
          unit:        [c['unit'] ?? ''],
          min:         [c['min'] ?? ''],
          max:         [c['max'] ?? ''],
          target:      [c['target'] ?? ''],
          method:      [c['method'] ?? ''],
        });
        break;

      case 'calculate':
        this.form = this.fb.group({
          formula:     [c['formula'] ?? ''],
          inputs:      [c['inputs'] ?? ''],
          outputVar:   [c['outputVar'] ?? ''],
        });
        break;

      case 'gettext':
        this.form = this.fb.group({
          label:       [c['label'] ?? ''],
          placeholder: [c['placeholder'] ?? ''],
          required:    [c['required'] ?? false],
          validation:  [c['validation'] ?? ''],
        });
        break;

      case 'list':
        this.form = this.fb.group({
          title:       [c['title'] ?? ''],
          items:       this.fb.array(
            (c['items'] as string[] ?? ['']).map(i => this.fb.control(i))
          ),
          allRequired: [c['allRequired'] ?? true],
        });
        break;

      case 'getdate':
        this.form = this.fb.group({
          label:        [c['label'] ?? ''],
          includeTime:  [c['includeTime'] ?? false],
          required:     [c['required'] ?? true],
          validationRule: [c['validationRule'] ?? ''],
        });
        break;

      case 'matcheck':
        this.form = this.fb.group({
          materialId:   [c['materialId'] ?? null],
          materialName: [c['materialName'] ?? ''],
          quantity:     [c['quantity'] ?? ''],
          unit:         [c['unit'] ?? ''],
          lotRequired:  [c['lotRequired'] ?? false],
          storageCheck: [c['storageCheck'] ?? false],
          checklist:    [c['checklist'] ?? ''],
        });
        break;

      case 'matreturn':
        this.form = this.fb.group({
          materialId:   [c['materialId'] ?? null],
          materialName: [c['materialName'] ?? ''],
          quantity:     [c['quantity'] ?? ''],
          unit:         [c['unit'] ?? ''],
          reason:       [c['reason'] ?? ''],
        });
        break;

      case 'equipment':
        this.form = this.fb.group({
          assetId:      [c['assetId'] ?? null],
          assetName:    [c['assetName'] ?? ''],
          action:       [c['action'] ?? 'use'],
          checkCal:     [c['checkCal'] ?? true],
          checkMaint:   [c['checkMaint'] ?? true],
          notes:        [c['notes'] ?? ''],
        });
        break;

      case 'sop':
        this.form = this.fb.group({
          sopId:        [c['sopId'] ?? null],
          sopName:      [c['sopName'] ?? ''],
          section:      [c['section'] ?? ''],
          mandatory:    [c['mandatory'] ?? true],
        });
        break;

      case 'document':
        this.form = this.fb.group({
          docType:      [c['docType'] ?? ''],
          docTitle:     [c['docTitle'] ?? ''],
          fillRequired: [c['fillRequired'] ?? false],
          signRequired: [c['signRequired'] ?? false],
          notes:        [c['notes'] ?? ''],
        });
        break;

      case 'decision':
        this.form = this.fb.group({
          conditionLabel: [c['conditionLabel'] ?? ''],
          condition:      [c['condition'] ?? ''],
          branches:       this.fb.array(
            (c['branches'] as string[] ?? ['Yes', 'No']).map(b => this.fb.control(b))
          ),
        });
        break;

      case 'parallel':
        this.form = this.fb.group({
          syncStrategy: [c['syncStrategy'] ?? 'wait-all'],
          lanes:        this.fb.array(
            (c['lanes'] as string[] ?? ['Lane 1', 'Lane 2']).map(l => this.fb.control(l))
          ),
        });
        break;

      case 'loop':
        this.form = this.fb.group({
          loopCondition: [c['loopCondition'] ?? ''],
          maxIterations: [c['maxIterations'] ?? 10],
          exitCondition: [c['exitCondition'] ?? ''],
        });
        break;

      default:
        this.form = this.fb.group({
          notes: [c['notes'] ?? ''],
        });
    }
  }

  // ── FormArray helpers ─────────────────────────────────────────────────────

  get branches(): FormArray { return this.form.get('branches') as FormArray; }
  get lanes(): FormArray    { return this.form.get('lanes') as FormArray; }
  get checkItems(): FormArray { return this.form.get('items') as FormArray; }

  addBranch(): void  { this.branches.push(this.fb.control('Branch ' + (this.branches.length + 1))); }
  removeBranch(i: number): void { this.branches.removeAt(i); }

  addLane(): void    { this.lanes.push(this.fb.control('Lane ' + (this.lanes.length + 1))); }
  removeLane(i: number): void { this.lanes.removeAt(i); }

  addCheckItem(): void { this.checkItems.push(this.fb.control('')); }
  removeCheckItem(i: number): void { this.checkItems.removeAt(i); }

  // ── Master data selection ─────────────────────────────────────────────────

  onMaterialSelect(item: MasterItem): void {
    this.form.patchValue({ materialId: item.id, materialName: item.label });
  }

  onAssetSelect(item: MasterItem): void {
    this.form.patchValue({ assetId: item.id, assetName: item.label });
  }

  onRoleSelect(item: MasterItem): void {
    this.form.patchValue({ roleId: item.id, roleName: item.label });
  }

  onSopSelect(item: MasterItem): void {
    this.form.patchValue({ sopId: item.id, sopName: item.label });
  }

  // ── Save / Close ──────────────────────────────────────────────────────────

  save(): void {
    if (!this.node) return;
    this.svc.updateNodeConfig(this.node.id, this.form.value);
  }

  close(): void { this.svc.selectNode(null); }
}
