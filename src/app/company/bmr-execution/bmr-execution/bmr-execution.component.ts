import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BmrInstanceService } from '../../../service/bmr-instance.service';
import { ApiService } from '../../../service/api.service';
import { AuthService } from '../../../service/auth.service';

@Component({
  selector: 'app-bmr-execution',
  templateUrl: './bmr-execution.component.html',
  styleUrls: ['./bmr-execution.component.scss'],
})
export class BmrExecutionComponent implements OnInit {
  bmrId!: number;
  runtime: any = null;
  loading = true;

  // Phase navigation
  phases: any[] = [];
  currentPhaseIndex = 0;

  // Users for dropdowns
  userOptions: { value: string; label: string }[] = [];
  productOptions: { value: string; label: string }[] = [];
  batchOptions: { value: string; label: string }[] = [];

  readonly userDropdownSettings = {
    singleSelection: true,
    idField: 'value',
    textField: 'label',
    allowSearchFilter: true,
    closeDropDownOnSelection: true,
    itemsShowLimit: 1,
  };

  // Unwrap a single-select multiselect value to a plain string
  private pickUser(val: any): string {
    if (Array.isArray(val)) {
      const v = val[0]?.value ?? val[0]?.label ?? '';
      return typeof v === 'string' ? v : '';
    }
    if (typeof val === 'string') return val;
    const v = val?.value ?? '';
    return typeof v === 'string' ? v : '';
  }

  // Wrap a plain string back to the array format the dropdown expects
  private wrapUser(name: any): any[] {
    if (!name || typeof name !== 'string' || !name.trim()) return [];
    const opt = this.userOptions.find(u => u.value === name);
    return opt ? [opt] : [{ value: name, label: name }];
  }

  // Weigh & Dispense
  dispensingRows: any[] = [];
  dispensingLoading = false;
  dispensingSaving = false;

  // Equipment Cleaning Log
  equipmentEntries: any[] = [];
  equipmentLoading = false;
  equipmentSaving = false;

  // Line Clearance Checklist
  lineClearance: any = null;
  lineClearanceLoading = false;
  lineClearanceSaving = false;
  // Multiselect wrapper arrays for product & area (keep lineClearance strings intact)
  lineClearanceProductSel: any[] = [];
  lineClearanceAreaSel: any[] = [];

  readonly areaLineOptions = [
    { value: 'Line A', label: 'Line A' },
    { value: 'Line B', label: 'Line B' },
    { value: 'Line C', label: 'Line C' },
    { value: 'Dispensing Area', label: 'Dispensing Area' },
    { value: 'Granulation Area', label: 'Granulation Area' },
    { value: 'Compression Area', label: 'Compression Area' },
    { value: 'Packing Area', label: 'Packing Area' },
  ];

  // IPC Data Sheet
  ipcData: any = null;
  ipcLoading = false;
  ipcSaving = false;

  readonly ipcStatusOptions = ['Pending', 'Pass', 'Fail', 'N/A'];

  // Yield Reconciliation
  yieldData: any = null;
  yieldLoading = false;
  yieldSaving = false;

  readonly yieldStatusOptions = ['Pending', 'Approved', 'Rejected', 'Under Review'];

  // Material Verification
  materialVerifyRows: any[] = [];
  materialVerifyMeta: any = null;
  materialVerifySaving = false;

  // Equipment Readiness
  equipmentReadinessRows: any[] = [];
  equipmentReadinessMeta: any = null;
  equipmentReadinessSaving = false;

  // Environmental Conditions
  envConditionRows: any[] = [];
  envConditionMeta: any = null;
  envConditionSaving = false;

  // Manufacturing Steps
  mfgStepsRows: any[] = [];
  mfgStepsMeta: any = null;
  mfgStepsSaving = false;

  // Deviations
  deviationsRows: any[] = [];
  deviationsSaving = false;

  // QA Review & Release
  qaReleaseData: any = null;
  qaReleaseSaving = false;

  readonly verificationStatusOptions = ['Pending', 'Verified', 'Rejected'];
  readonly readinessStatusOptions    = ['Pending', 'Ready', 'Not Ready', 'Under Maintenance'];
  readonly stepStatusOptions         = ['Pending', 'In Progress', 'Completed', 'Skipped'];
  readonly deviationSeverityOptions  = ['Minor', 'Major', 'Critical'];
  readonly deviationStatusOptions    = ['Open', 'Under Investigation', 'Closed'];
  readonly qaDecisionOptions         = ['Pending', 'Released', 'Rejected', 'On Hold'];

  readonly defaultIpcParameters = [
    { parameter: 'Blend uniformity', specification: '98-102%',        result: '', uom: '%',    status: 'Pending' },
    { parameter: 'Moisture content', specification: '< 2%',           result: '', uom: '%',    status: 'Pending' },
    { parameter: 'Particle size',    specification: 'D90 < 150μm',    result: '', uom: 'μm',   status: 'Pending' },
    { parameter: 'Bulk density',     specification: '0.4–0.6 g/mL',   result: '', uom: 'g/mL', status: 'Pending' },
  ];

  readonly defaultChecklistItems = [
    'Previous batch labels removed',
    'All raw materials of previous batch removed',
    'Equipment cleaned and tagged',
    'Floor and walls cleaned',
    'Correct BMR available',
    'Personnel wearing correct PPE',
  ];

  readonly cleaningAgentOptions = ['Isopropyl Alcohol', 'Purified Water', 'Sodium Hypochlorite', 'Detergent'];
  readonly cleaningMethodOptions = ['Wiping', 'Rinsing', 'Spraying', 'Soaking'];
  readonly cleaningStatusOptions = ['Pending', 'In Progress', 'Completed', 'Verified'];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bmrSvc: BmrInstanceService,
    private api: ApiService,
    public auth: AuthService,
    private snack: MatSnackBar,
  ) {}

  ngOnInit() {
    this.bmrId = parseInt(this.route.snapshot.paramMap.get('id')!, 10);
    this.equipmentEntries = [this.newEquipmentEntry()];
    this.lineClearance = this.newLineClearance();
    this.ipcData = this.newIpcData();
    this.yieldData = this.newYieldData();
    this.materialVerifyMeta    = this.newMetaSignoff();
    this.materialVerifyRows    = [this.newMaterialVerifyRow()];
    this.equipmentReadinessMeta= this.newMetaSignoff();
    this.equipmentReadinessRows= [this.newEquipmentReadinessRow()];
    this.envConditionMeta      = this.newMetaSignoff();
    this.envConditionRows      = [this.newEnvConditionRow()];
    this.mfgStepsMeta          = this.newMetaSignoff();
    this.mfgStepsRows          = [this.newMfgStepRow()];
    this.deviationsRows        = [];
    this.qaReleaseData         = this.newQaReleaseData();
    this.loadUsers().then(() => this.load());
    this.loadProducts();
  }

  loadUsers(): Promise<void> {
    return new Promise(resolve => {
      this.api.getFromRoot<any>('company/businessuser/esign').subscribe({
        next: res => {
          // Handle all possible response shapes
          let raw: any[];
          if (Array.isArray(res?.data))       raw = res.data;
          else if (Array.isArray(res?.body?.data)) raw = res.body.data;
          else if (Array.isArray(res?.items)) raw = res.items;
          else if (Array.isArray(res))        raw = res;
          else                                raw = [];

          this.userOptions = raw.map((u: any) => {
            const name =
              u.name ||
              u.full_name || u.fullName ||
              u.user_name || u.username ||
              u.employee_name || u.employeeName ||
              `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
              u.email ||
              `User ${u.id}`;
            return { value: String(name), label: String(name) };
          });
          resolve();
        },
        error: (err) => {
          console.error('[BMR] loadUsers error:', err);
          resolve();
        },
      });
    });
  }

  loadProducts() {
    this.api.getFromRoot<any>('company/product/esign').subscribe({
      next: res => {
        const products = res?.data ?? res?.items ?? (Array.isArray(res) ? res : []);
        this.productOptions = (Array.isArray(products) ? products : []).map((p: any) => {
          const name = p.name || p.product_name || p.productName || p.title || p.product_id || p.code || `Product ${p.id}`;
          const id = p.id || p.product_id || p.productId || p.uuid || p.code || name;
          const code = p.code || p.product_code || p.productCode || p.product_id || '';
          const label = code && !String(name).includes(String(code)) ? `${name} (${code})` : String(name);
          return { value: String(id), label };
        });
      },
      error: () => {},
    });
  }

  onPreviousProductChange(productId: string) {
    this.lineClearance.previous_batch_no = '';
    this.loadProductBatches(productId);
  }

  onLineClearanceProductChange(event: any) {
    // If multiselect emits the single item onSelect
    const item = Array.isArray(event) ? event[0] : event;
    const val = item?.value ?? '';
    this.lineClearance.previous_product = val;
    this.lineClearance.previous_batch_no = '';
    this.loadProductBatches(val);
  }

  onLineClearanceAreaChange(event: any) {
    const item = Array.isArray(event) ? event[0] : event;
    this.lineClearance.area_line = item?.value ?? '';
  }

  loadProductBatches(productId: string) {
    if (!productId) {
      this.batchOptions = [];
      return;
    }

    this.api.getFromRoot<any>(`company/product-batch/byProductId/${productId}`).subscribe({
      next: res => {
        const batches = res?.data ?? res?.items ?? (Array.isArray(res) ? res : []);
        this.batchOptions = (Array.isArray(batches) ? batches : []).map((b: any) => {
          const batchNo = b.batch_no || b.batchNo || b.batch_number || b.batchNumber || b.id;
          return { value: String(batchNo), label: String(batchNo) };
        });
      },
      error: () => {
        this.batchOptions = [];
      },
    });
  }

  load() {
    this.loading = true;
    this.bmrSvc.getRuntime(this.bmrId).subscribe({
      next: rt => {
        this.runtime = rt;
        this.initPhases();
        this.loading = false;
      },
      error: () => {
        this.snack.open('Failed to load BMR', 'Dismiss', { duration: 3000 });
        this.loading = false;
      },
    });
  }

  initPhases() {
    const operations = this.runtime?.operations || [];
    this.phases = operations
      .filter((op: any) => !op.operationName.toLowerCase().includes('overview'))
      .map((op: any) => ({
        id: op.operationInstanceId,
        name: op.operationName,
        sequenceNo: op.sequenceNo,
        status: op.status,
        steps: op.steps || [],
        isWeighDispense:      op.operationName.toLowerCase().includes('weigh'),
        isEquipmentCleaning:  op.operationName.toLowerCase().includes('equipment clean') || (op.operationName.toLowerCase().includes('equipment') && !op.operationName.toLowerCase().includes('readiness') && !op.operationName.toLowerCase().includes('ready')),
        isLineClearance:      op.operationName.toLowerCase().includes('line clearance') || op.operationName.toLowerCase().includes('line_clearance'),
        isIpc:                op.operationName.toLowerCase().includes('ipc') || op.operationName.toLowerCase().includes('in-process') || op.operationName.toLowerCase().includes('in process'),
        isYield:              op.operationName.toLowerCase().includes('yield'),
        isMaterialVerify:     op.operationName.toLowerCase().includes('material verif'),
        isEquipmentReadiness: op.operationName.toLowerCase().includes('equipment readiness') || op.operationName.toLowerCase().includes('equipment ready'),
        isEnvCondition:       op.operationName.toLowerCase().includes('environmental') || op.operationName.toLowerCase().includes('environment'),
        isMfgSteps:           op.operationName.toLowerCase().includes('manufacturing step') || op.operationName.toLowerCase().includes('mfg step'),
        isDeviations:         op.operationName.toLowerCase().includes('deviation'),
        isQaRelease:          op.operationName.toLowerCase().includes('qa review') || op.operationName.toLowerCase().includes('release'),
      }));
    this.currentPhaseIndex = 0;
    this.onPhaseChanged();
  }

  get currentPhase(): any {
    return this.phases[this.currentPhaseIndex] || null;
  }

  get isWeighDispensePhase(): boolean {
    return this.currentPhase?.isWeighDispense || false;
  }

  get isEquipmentCleaningPhase(): boolean {
    return this.currentPhase?.isEquipmentCleaning || false;
  }

  get isLineClearancePhase(): boolean {
    return this.currentPhase?.isLineClearance || false;
  }

  get isIpcPhase(): boolean {
    return this.currentPhase?.isIpc || false;
  }

  get isYieldPhase(): boolean {
    return this.currentPhase?.isYield || false;
  }

  get isMaterialVerifyPhase(): boolean     { return this.currentPhase?.isMaterialVerify || false; }
  get isEquipmentReadinessPhase(): boolean { return this.currentPhase?.isEquipmentReadiness || false; }
  get isEnvConditionPhase(): boolean       { return this.currentPhase?.isEnvCondition || false; }
  get isMfgStepsPhase(): boolean           { return this.currentPhase?.isMfgSteps || false; }
  get isDeviationsPhase(): boolean         { return this.currentPhase?.isDeviations || false; }
  get isQaReleasePhase(): boolean          { return this.currentPhase?.isQaRelease || false; }

  get isKnownPhase(): boolean {
    return this.isWeighDispensePhase     || this.isEquipmentCleaningPhase ||
           this.isLineClearancePhase     || this.isIpcPhase                ||
           this.isYieldPhase             || this.isMaterialVerifyPhase     ||
           this.isEquipmentReadinessPhase|| this.isEnvConditionPhase       ||
           this.isMfgStepsPhase          || this.isDeviationsPhase         ||
           this.isQaReleasePhase;
  }

  goToPhase(index: number) {
    if (index >= 0 && index < this.phases.length) {
      this.currentPhaseIndex = index;
      this.onPhaseChanged();
    }
  }

  isPhaseCompleted(phase: any): boolean {
    return ['completed', 'complete', 'done', 'approved', 'closed', 'released']
      .includes(this.normalizePhaseStatus(phase?.status));
  }

  isPhaseActive(phase: any, index: number): boolean {
    return index === this.currentPhaseIndex && !this.isPhaseCompleted(phase);
  }

  isPhasePending(phase: any, index: number): boolean {
    return !this.isPhaseCompleted(phase) && !this.isPhaseActive(phase, index);
  }

  private normalizePhaseStatus(status: any): string {
    return String(status || '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
  }

  onPhaseChanged() {
    if (this.isWeighDispensePhase)     this.loadDispensing();
    if (this.isEquipmentCleaningPhase) this.loadEquipmentCleaning();
    if (this.isLineClearancePhase)     this.loadLineClearance();
    if (this.isIpcPhase)               this.loadIpc();
    if (this.isYieldPhase)             this.loadYield();
    if (this.isMaterialVerifyPhase)    this.loadMaterialVerify();
    if (this.isEquipmentReadinessPhase)this.loadEquipmentReadiness();
    if (this.isEnvConditionPhase)      this.loadEnvCondition();
    if (this.isMfgStepsPhase)          this.loadMfgSteps();
    if (this.isDeviationsPhase)        this.loadDeviations();
    if (this.isQaReleasePhase)         this.loadQaRelease();
  }

  loadDispensing() {
    this.dispensingLoading = true;
    this.bmrSvc.getDispensing(this.bmrId).subscribe({
      next: res => {
        const saved = res.items || [];
        if (saved.length > 0) {
          this.dispensingRows = saved.map((r: any) => ({
            ...r,
            dispensed_by: this.wrapUser(r.dispensed_by),
            checked_by:   this.wrapUser(r.checked_by),
          }));
          this.dispensingLoading = false;
        } else {
          this.populateDispensingFromRecipe();
        }
      },
      error: () => {
        this.populateDispensingFromRecipe();
      },
    });
  }

  private populateDispensingFromRecipe() {
    const recipeId = this.runtime?.recipeId;
    const batchSize = parseFloat(this.runtime?.batchSize) || 0;

    if (!recipeId) {
      this.dispensingRows = [];
      this.dispensingLoading = false;
      return;
    }

    this.api.getFromRoot<any>(`sfg/${recipeId}`).subscribe({
      next: res => {
        const recipe = res?.data ?? res;
        const materials: any[] = recipe?.raw_materials ?? [];
        const recipeYield = parseFloat(recipe?.expected_yield) || 1;
        const scaleFactor = batchSize > 0 ? batchSize / recipeYield : 1;

        this.dispensingRows = materials.map((m: any) => ({
          material_id:   m.material_code ?? m.raw_material_id ?? m.id ?? null,
          material_name: m.rawMaterialName || m.material_name || m.material_code || m.raw_material_id || '',
          req_qty:       (m.quantity != null || m.qty != null)
                           ? +(parseFloat(m.quantity ?? m.qty) * scaleFactor).toFixed(4)
                           : null,
          uom:           m.uom_name || m.uom_label || (typeof m.uom === 'string' && m.uom.length < 20 ? m.uom : '') || '',
          tare_wt:       0,
          gross_wt:      0,
          net_wt:        0,
          dispensed_by:  [] as any[],
          checked_by:    [] as any[],
          _from_recipe:  true,
        }));

        this.dispensingLoading = false;
      },
      error: () => {
        this.dispensingRows = [];
        this.dispensingLoading = false;
      },
    });
  }

  saveDispensing() {
    this.dispensingSaving = true;
    const rows = this.dispensingRows.map(r => ({
      ...r,
      dispensed_by: this.pickUser(r.dispensed_by),
      checked_by:   this.pickUser(r.checked_by),
    }));
    this.bmrSvc.saveDispensing(this.bmrId, rows).subscribe({
      next: () => {
        this.snack.open('Dispensing sheet saved', '', { duration: 2500 });
        this.dispensingSaving = false;
      },
      error: () => {
        this.snack.open('Save failed', 'Dismiss', { duration: 3000 });
        this.dispensingSaving = false;
      },
    });
  }

  addDispensingRow() {
    this.dispensingRows = [...this.dispensingRows, {
      material_id: null, material_name: '', req_qty: null, uom: '',
      tare_wt: 0, gross_wt: 0, net_wt: 0, dispensed_by: [] as any[], checked_by: [] as any[],
    }];
  }

  removeDispensingRow(idx: number) {
    this.dispensingRows = this.dispensingRows.filter((_, i) => i !== idx);
  }

  calcNetWt(row: any) {
    const tare  = parseFloat(row.tare_wt)  || 0;
    const gross = parseFloat(row.gross_wt) || 0;
    row.net_wt  = +(gross - tare).toFixed(4);
  }

  loadEquipmentCleaning() {
    this.equipmentLoading = true;
    this.bmrSvc.getEquipmentCleaning(this.bmrId).subscribe({
      next: res => {
        this.equipmentEntries = (res.items?.length)
          ? res.items.map((e: any) => ({ ...e, performed_by: this.wrapUser(e.performed_by), verified_by: this.wrapUser(e.verified_by) }))
          : [this.newEquipmentEntry()];
        this.equipmentLoading = false;
      },
      error: () => {
        this.equipmentEntries = [this.newEquipmentEntry()];
        this.equipmentLoading = false;
      },
    });
  }

  saveEquipmentCleaning() {
    this.equipmentSaving = true;
    const entries = this.equipmentEntries.map(e => ({ ...e, performed_by: this.pickUser(e.performed_by), verified_by: this.pickUser(e.verified_by) }));
    this.bmrSvc.saveEquipmentCleaning(this.bmrId, entries).subscribe({
      next: () => {
        this.snack.open('Equipment cleaning log saved', '', { duration: 2500 });
        this.equipmentSaving = false;
      },
      error: () => {
        this.snack.open('Save failed', 'Dismiss', { duration: 3000 });
        this.equipmentSaving = false;
      },
    });
  }

  addEquipmentEntry() {
    this.equipmentEntries = [...this.equipmentEntries, this.newEquipmentEntry()];
  }

  removeEquipmentEntry(idx: number) {
    this.equipmentEntries = this.equipmentEntries.filter((_, i) => i !== idx);
  }

  private newEquipmentEntry() {
    return {
      equipment_id: null, equipment_name: '',
      cleaning_agent: '', cleaning_method: '',
      contact_time: null, temperature: null,
      cleaning_date: '', performed_by: [] as any[],
      verified_by: [] as any[], status: 'Pending', remarks: '',
    };
  }

  private newLineClearance() {
    return {
      area_line: '',
      previous_product: '',
      previous_batch_no: '',
      performed_by: [] as any[],
      verified_by: [] as any[],
      date: '',
      items: this.defaultChecklistItems.map(label => ({ label, complied: false })),
    };
  }

  loadLineClearance() {
    this.lineClearanceLoading = true;
    this.bmrSvc.getLineClearance(this.bmrId).subscribe({
      next: res => {
        if (res && res.area_line !== undefined) {
          this.lineClearance = {
            ...res,
            performed_by: this.wrapUser(res.performed_by),
            verified_by:  this.wrapUser(res.verified_by),
            items: res.items?.length
              ? res.items
              : this.defaultChecklistItems.map(label => ({ label, complied: false })),
          };
        } else {
          this.lineClearance = this.newLineClearance();
        }
        // Sync multiselect wrapper arrays
        const pv = this.lineClearance.previous_product;
        this.lineClearanceProductSel = pv
          ? [this.productOptions.find(p => p.value === pv) || { value: pv, label: pv }]
          : [];
        this.lineClearanceAreaSel = this.lineClearance.area_line
          ? [this.areaLineOptions.find(a => a.value === this.lineClearance.area_line) || { value: this.lineClearance.area_line, label: this.lineClearance.area_line }]
          : [];

        this.loadProductBatches(pv);
        this.lineClearanceLoading = false;
      },
      error: () => {
        this.lineClearance = this.newLineClearance();
        this.lineClearanceProductSel = [];
        this.lineClearanceAreaSel = [];
        this.lineClearanceLoading = false;
      },
    });
  }

  saveLineClearance() {
    this.lineClearanceSaving = true;
    const payload = { ...this.lineClearance, performed_by: this.pickUser(this.lineClearance.performed_by), verified_by: this.pickUser(this.lineClearance.verified_by) };
    this.bmrSvc.saveLineClearance(this.bmrId, payload).subscribe({
      next: () => {
        this.snack.open('Line clearance saved', '', { duration: 2500 });
        this.lineClearanceSaving = false;
      },
      error: () => {
        this.snack.open('Save failed', 'Dismiss', { duration: 3000 });
        this.lineClearanceSaving = false;
      },
    });
  }

  private newIpcData() {
    return {
      manufacturing_stage: '',
      checked_by: [] as any[],
      date: '',
      remarks: '',
      parameters: this.defaultIpcParameters.map(p => ({ ...p })),
    };
  }

  loadIpc() {
    this.ipcLoading = true;
    this.bmrSvc.getIpc(this.bmrId).subscribe({
      next: res => {
        if (res && res.manufacturing_stage !== undefined) {
          this.ipcData = {
            ...res,
            checked_by: this.wrapUser(res.checked_by),
            parameters: res.parameters?.length
              ? res.parameters
              : this.defaultIpcParameters.map(p => ({ ...p })),
          };
        } else {
          this.ipcData = this.newIpcData();
        }
        this.ipcLoading = false;
      },
      error: () => {
        this.ipcData = this.newIpcData();
        this.ipcLoading = false;
      },
    });
  }

  saveIpc() {
    this.ipcSaving = true;
    const payload = { ...this.ipcData, checked_by: this.pickUser(this.ipcData.checked_by) };
    this.bmrSvc.saveIpc(this.bmrId, payload).subscribe({
      next: () => {
        this.snack.open('IPC data sheet saved', '', { duration: 2500 });
        this.ipcSaving = false;
      },
      error: () => {
        this.snack.open('Save failed', 'Dismiss', { duration: 3000 });
        this.ipcSaving = false;
      },
    });
  }

  private newYieldData() {
    return {
      theoretical_yield: null,
      actual_yield: null,
      yield_pct: null,
      losses_rejections: '',
      performed_by: [] as any[],
      verified_by: [] as any[],
      date: '',
      status: 'Pending',
      notes: '',
      deviation_required: null as boolean | null,
    };
  }

  calcYieldPct() {
    const t = parseFloat(this.yieldData.theoretical_yield);
    const a = parseFloat(this.yieldData.actual_yield);
    if (t && a && t > 0) {
      this.yieldData.yield_pct = +((a / t) * 100).toFixed(2);
    } else {
      this.yieldData.yield_pct = null;
    }
  }

  loadYield() {
    this.yieldLoading = true;
    this.bmrSvc.getYield(this.bmrId).subscribe({
      next: res => {
        const raw = (res && res.status !== undefined) ? res : this.newYieldData();
        this.yieldData = { ...raw, performed_by: this.wrapUser(raw.performed_by), verified_by: this.wrapUser(raw.verified_by) };
        this.yieldLoading = false;
      },
      error: () => {
        this.yieldData = this.newYieldData();
        this.yieldLoading = false;
      },
    });
  }

  saveYield() {
    this.yieldSaving = true;
    const payload = { ...this.yieldData, performed_by: this.pickUser(this.yieldData.performed_by), verified_by: this.pickUser(this.yieldData.verified_by) };
    this.bmrSvc.saveYield(this.bmrId, payload).subscribe({
      next: () => {
        this.snack.open('Yield reconciliation saved', '', { duration: 2500 });
        this.yieldSaving = false;
      },
      error: () => {
        this.snack.open('Save failed', 'Dismiss', { duration: 3000 });
        this.yieldSaving = false;
      },
    });
  }

  onDeviationRequired() {
    this.yieldData.deviation_required = true;
    const payload = {
      ...this.yieldData,
      performed_by: this.pickUser(this.yieldData.performed_by),
      verified_by: this.pickUser(this.yieldData.verified_by),
    };
    this.bmrSvc.saveYield(this.bmrId, payload).subscribe({
      next: () => {
        this.router.navigate(['/qms/deviations/new'], {
          queryParams: {
            bmr_id: this.bmrId,
            batch_no: this.runtime?.batchNo || '',
            bmr_no: this.runtime?.bmrNo || '',
            product_id: this.runtime?.productId || this.runtime?.product_id || '',
            product_name: this.runtime?.productName || this.runtime?.product_name || '',
          },
        });
      },
      error: () => {
        // Navigate even if save fails — deviation is more important
        this.router.navigate(['/qms/deviations/new'], {
          queryParams: {
            bmr_id: this.bmrId,
            batch_no: this.runtime?.batchNo || '',
            bmr_no: this.runtime?.bmrNo || '',
            product_id: this.runtime?.productId || this.runtime?.product_id || '',
            product_name: this.runtime?.productName || this.runtime?.product_name || '',
          },
        });
      },
    });
  }

  /* ── Shared sign-off meta ── */
  private newMetaSignoff() {
    return { performed_by: [] as any[], verified_by: [] as any[], date: '', remarks: '' };
  }

  private wrapMeta(meta: any): any {
    return {
      ...meta,
      performed_by: this.wrapUser(meta?.performed_by),
      verified_by:  this.wrapUser(meta?.verified_by),
    };
  }

  private unwrapMeta(meta: any): any {
    return {
      ...meta,
      performed_by: this.pickUser(meta?.performed_by),
      verified_by:  this.pickUser(meta?.verified_by),
    };
  }

  /* ── Material Verification ── */
  private newMaterialVerifyRow() {
    return {
      material_name: '', material_code: '', batch_no: '', mfg_date: '',
      expiry_date: '', qty_received: null, uom: '',
      coa_received: false, label_verified: false, container_intact: false,
      ar_no: '', status: 'Pending', remarks: '',
    };
  }

  loadMaterialVerify() {
    this.bmrSvc.getProcessLog(this.bmrId, 'material-verification').subscribe({
      next: res => {
        this.materialVerifyMeta = this.wrapMeta(res?.meta || this.newMetaSignoff());
        this.materialVerifyRows = res?.rows?.length ? res.rows : [this.newMaterialVerifyRow()];
      },
      error: () => {
        this.materialVerifyMeta = this.newMetaSignoff();
        this.materialVerifyRows = [this.newMaterialVerifyRow()];
      },
    });
  }

  saveMaterialVerify() {
    this.materialVerifySaving = true;
    const payload = { meta: this.unwrapMeta(this.materialVerifyMeta), rows: this.materialVerifyRows };
    this.bmrSvc.saveProcessLog(this.bmrId, 'material-verification', payload).subscribe({
      next: () => { this.snack.open('Material verification saved', '', { duration: 2500 }); this.materialVerifySaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.materialVerifySaving = false; },
    });
  }
  addMaterialVerifyRow() { this.materialVerifyRows = [...this.materialVerifyRows, this.newMaterialVerifyRow()]; }
  removeMaterialVerifyRow(i: number) { this.materialVerifyRows = this.materialVerifyRows.filter((_, idx) => idx !== i); }

  /* ── Equipment Readiness ── */
  private newEquipmentReadinessRow() {
    return {
      equipment_name: '', equipment_id: '', last_calibration_date: '',
      next_calibration_due: '', last_qualification: '', cleaned_status_tag: false,
      calibration_valid: false, status: 'Pending', remarks: '',
    };
  }

  loadEquipmentReadiness() {
    this.bmrSvc.getProcessLog(this.bmrId, 'equipment-readiness').subscribe({
      next: res => {
        this.equipmentReadinessMeta = this.wrapMeta(res?.meta || this.newMetaSignoff());
        this.equipmentReadinessRows = res?.rows?.length ? res.rows : [this.newEquipmentReadinessRow()];
      },
      error: () => {
        this.equipmentReadinessMeta = this.newMetaSignoff();
        this.equipmentReadinessRows = [this.newEquipmentReadinessRow()];
      },
    });
  }

  saveEquipmentReadiness() {
    this.equipmentReadinessSaving = true;
    const payload = { meta: this.unwrapMeta(this.equipmentReadinessMeta), rows: this.equipmentReadinessRows };
    this.bmrSvc.saveProcessLog(this.bmrId, 'equipment-readiness', payload).subscribe({
      next: () => { this.snack.open('Equipment readiness saved', '', { duration: 2500 }); this.equipmentReadinessSaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.equipmentReadinessSaving = false; },
    });
  }
  addEquipmentReadinessRow() { this.equipmentReadinessRows = [...this.equipmentReadinessRows, this.newEquipmentReadinessRow()]; }
  removeEquipmentReadinessRow(i: number) { this.equipmentReadinessRows = this.equipmentReadinessRows.filter((_, idx) => idx !== i); }

  /* ── Environmental Conditions ── */
  private newEnvConditionRow() {
    return {
      time: '', area: '', temperature: null, humidity: null,
      diff_pressure: null, particle_count: null, status: 'Within Limit',
    };
  }

  loadEnvCondition() {
    this.bmrSvc.getProcessLog(this.bmrId, 'environmental-conditions').subscribe({
      next: res => {
        this.envConditionMeta = this.wrapMeta(res?.meta || this.newMetaSignoff());
        this.envConditionRows = res?.rows?.length ? res.rows : [this.newEnvConditionRow()];
      },
      error: () => {
        this.envConditionMeta = this.newMetaSignoff();
        this.envConditionRows = [this.newEnvConditionRow()];
      },
    });
  }

  saveEnvCondition() {
    this.envConditionSaving = true;
    const payload = { meta: this.unwrapMeta(this.envConditionMeta), rows: this.envConditionRows };
    this.bmrSvc.saveProcessLog(this.bmrId, 'environmental-conditions', payload).subscribe({
      next: () => { this.snack.open('Environmental log saved', '', { duration: 2500 }); this.envConditionSaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.envConditionSaving = false; },
    });
  }
  addEnvConditionRow() { this.envConditionRows = [...this.envConditionRows, this.newEnvConditionRow()]; }
  removeEnvConditionRow(i: number) { this.envConditionRows = this.envConditionRows.filter((_, idx) => idx !== i); }

  /* ── Manufacturing Steps ── */
  private newMfgStepRow() {
    return {
      step_no: '', description: '', set_value: '', actual_value: '',
      start_time: '', end_time: '', performed_by: '', verified_by: '',
      status: 'Pending', remarks: '',
    };
  }

  loadMfgSteps() {
    this.bmrSvc.getProcessLog(this.bmrId, 'manufacturing-steps').subscribe({
      next: res => {
        this.mfgStepsMeta = this.wrapMeta(res?.meta || this.newMetaSignoff());
        this.mfgStepsRows = res?.rows?.length ? res.rows : [this.newMfgStepRow()];
      },
      error: () => {
        this.mfgStepsMeta = this.newMetaSignoff();
        this.mfgStepsRows = [this.newMfgStepRow()];
      },
    });
  }

  saveMfgSteps() {
    this.mfgStepsSaving = true;
    const payload = { meta: this.unwrapMeta(this.mfgStepsMeta), rows: this.mfgStepsRows };
    this.bmrSvc.saveProcessLog(this.bmrId, 'manufacturing-steps', payload).subscribe({
      next: () => { this.snack.open('Manufacturing steps saved', '', { duration: 2500 }); this.mfgStepsSaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.mfgStepsSaving = false; },
    });
  }
  addMfgStepRow() { this.mfgStepsRows = [...this.mfgStepsRows, this.newMfgStepRow()]; }
  removeMfgStepRow(i: number) { this.mfgStepsRows = this.mfgStepsRows.filter((_, idx) => idx !== i); }

  /* ── Deviations ── */
  private newDeviationRow() {
    return {
      deviation_no: '', date: '', stage: '', description: '',
      severity: 'Minor', impact_assessment: '', root_cause: '',
      corrective_action: '', preventive_action: '',
      reported_by: '', reviewed_by: '', status: 'Open',
    };
  }

  loadDeviations() {
    this.bmrSvc.getProcessLog(this.bmrId, 'deviations').subscribe({
      next: res => { this.deviationsRows = res?.rows?.length ? res.rows : []; },
      error: () => { this.deviationsRows = []; },
    });
  }

  saveDeviations() {
    this.deviationsSaving = true;
    this.bmrSvc.saveProcessLog(this.bmrId, 'deviations', { rows: this.deviationsRows }).subscribe({
      next: () => { this.snack.open('Deviations saved', '', { duration: 2500 }); this.deviationsSaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.deviationsSaving = false; },
    });
  }
  addDeviationRow() { this.deviationsRows = [...this.deviationsRows, this.newDeviationRow()]; }
  removeDeviationRow(i: number) { this.deviationsRows = this.deviationsRows.filter((_, idx) => idx !== i); }

  /* ── QA Review & Release ── */
  private newQaReleaseData() {
    return {
      bmr_review_complete: false, deviations_closed: false,
      ipc_results_within_limits: false, yield_within_limits: false,
      packaging_inspection_complete: false, coa_attached: false,
      reviewer_name: '', reviewer_comments: '',
      qa_decision: 'Pending', release_date: '',
      released_by: '', authorized_signatory: '', batch_disposition: '',
    };
  }

  loadQaRelease() {
    this.bmrSvc.getProcessLog(this.bmrId, 'qa-release').subscribe({
      next: res => { this.qaReleaseData = (res && res.qa_decision !== undefined) ? res : this.newQaReleaseData(); },
      error: () => { this.qaReleaseData = this.newQaReleaseData(); },
    });
  }

  saveQaRelease() {
    this.qaReleaseSaving = true;
    this.bmrSvc.saveProcessLog(this.bmrId, 'qa-release', this.qaReleaseData).subscribe({
      next: () => { this.snack.open('QA release saved', '', { duration: 2500 }); this.qaReleaseSaving = false; },
      error: () => { this.snack.open('Save failed', 'Dismiss', { duration: 3000 }); this.qaReleaseSaving = false; },
    });
  }

  nextPhase() {
    if (this.currentPhaseIndex < this.phases.length - 1) {
      this.currentPhaseIndex++;
    }
  }

  previousPhase() {
    if (this.currentPhaseIndex > 0) {
      this.currentPhaseIndex--;
    }
  }

  back() {
    this.router.navigate(['/qms/bmr-execution']);
  }

  phaseStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      completed: 'check_circle',
      in_progress: 'radio_button_checked',
      available: 'radio_button_unchecked',
      pending: 'lock',
    };
    return icons[status] || 'lock';
  }

  phaseStatusClass(status: string): string {
    const classes: Record<string, string> = {
      completed: 'phase-done',
      available: 'phase-active',
      in_progress: 'phase-active',
      pending: 'phase-pending',
    };
    return classes[status] || 'phase-pending';
  }
}
