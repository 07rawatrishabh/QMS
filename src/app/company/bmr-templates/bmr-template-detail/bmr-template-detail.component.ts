import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BmrTemplateService } from '../../../service/bmr-template.service';
import { BmrRecordService } from '../../../service/bmr-record.service';
import { MbrService } from '../../../service/mbr.service';
import { environment } from '../../../../environments/environment';

export const BMR_PHASES = [
  'BMR Overview',
  'Equipment Cleaning Log',
  'Line Clearance Checklist',
  'IPC Data Sheet',
  'Yield Reconciliation',
];
const PHASE_ORDER = new Map(BMR_PHASES.map((phase, index) => [phase.toLowerCase(), index]));

@Component({
  selector: 'app-bmr-template-detail',
  templateUrl: './bmr-template-detail.component.html',
  styleUrl: './bmr-template-detail.component.scss',
})
export class BmrTemplateDetailComponent implements OnInit {
  template: any = null;
  id: string | null = null;
  activePhase = 0;
  BMR_PHASES = BMR_PHASES;
  bmrCompleted = false;
  saving = false;

  recordId: number | null = null;
  usersList: string[] = [];

  readonly cleaningAgents = [
    '70% Isopropyl Alcohol (IPA)', 'Purified Water', '1% Sodium Hypochlorite',
    '2% Benzalkonium Chloride', 'Phosphoric Acid (2%)', 'Sodium Lauryl Sulphate (SLS)',
    'Distilled Water', 'Acetone', '0.1% Quaternary Ammonium', 'Detergent Solution'
  ];
  readonly cleaningMethods = [
    'Wipe', 'CIP (Clean-In-Place)', 'COP (Clean-Out-of-Place)',
    'Spray', 'Rinse', 'Foam Cleaning', 'Manual Scrubbing', 'Ultrasonic Cleaning'
  ];
  readonly productionAreas = [
    'Compression Room', 'Granulation Room', 'Blending Room', 'Coating Room',
    'Filling Room', 'Packaging Area', 'Dispensing Area', 'Dispensary',
    'Tablet Press Area', 'Capsule Filling Area', 'Quality Control Lab',
    'Warehouse / Staging Area', 'Clean Room', 'Sterile Manufacturing Area'
  ];

  allProducts: { id: any; name: string }[] = [];
  allBatches: string[] = [];
  assetsList: { id: any; name: string }[] = [];
  assetsSearch = '';
  assetsLoading = false;

  // Phase 0 — Dispensing Sheet
  dispensingSheet: {
    material_id: string;
    qty: any;
    uom: string;
    tare_weight: number | null;
    gross_weight: number | null;
    net_weight: number | null;
    dispensed_by: string;
    checked_by: string;
  }[] = [];

  cleaningEntries: {
    equipment: string; cleaning_agent: string; method: string;
    contact_time: string; temperature: string; performed_by: string;
    verified_by: string; date: string; remarks: string; status: string;
  }[] = [this.blankCleaningEntry()];
  lineClearance = {
    area: '', previous_product: '', previous_batch: '', checklist: [
      { item: 'Previous batch labels removed', done: false },
      { item: 'All raw materials of previous batch removed', done: false },
      { item: 'Equipment cleaned and tagged', done: false },
      { item: 'Floor and walls cleaned', done: false },
      { item: 'Correct BMR available', done: false },
      { item: 'Personnel wearing correct PPE', done: false },
    ],
    performed_by: '', verified_by: '', date: '', status: 'Pending'
  };
  ipcData = {
    stage: '', checked_by: '', date: '', remarks: '', status: 'Pending',
    rows: [
      { parameter: 'Blend uniformity', specification: '98-102%', result: '', uom: '%', status: 'Pending' },
      { parameter: 'Moisture content', specification: '< 2%', result: '', uom: '%', status: 'Pending' },
      { parameter: 'Particle size', specification: 'D90 < 150µm', result: '', uom: 'µm', status: 'Pending' },
      { parameter: 'Bulk density', specification: '0.4–0.6 g/mL', result: '', uom: 'g/mL', status: 'Pending' },
    ]
  };
  yieldRecon = {
    theoretical_yield: '', actual_yield: '', yield_percentage: '',
    reconciliation_notes: '', losses: '', performed_by: '', verified_by: '',
    date: '', status: 'Pending'
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private templateService: BmrTemplateService,
    private recordService: BmrRecordService,
    private mbrService: MbrService,
    private snack: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.searchAssets();
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.templateService.getById(Number(this.id)).subscribe({
        next: (t) => {
          this.template = t;
          if (t.expected_yield) this.yieldRecon.theoretical_yield = t.expected_yield;
          // Initialize dispensing sheet rows from template materials
          if (t.materials && Array.isArray(t.materials)) {
            this.dispensingSheet = t.materials.map((m: any) => ({
              material_id: m.material_id,
              qty: m.qty,
              uom: m.uom,
              tare_weight: null,
              gross_weight: null,
              net_weight: null,
              dispensed_by: '',
              checked_by: '',
            }));
          }
          this.loadProductsAndBatches(t.product_id);
          this.loadCanvasPhaseOrder(t);
          this.loadRecord();
        },
        error: () => {
          this.snack.open('Failed to load BMR Template', '', { duration: 3000 });
          this.router.navigate(['/qms/bmr-templates']);
        }
      });
    }
  }

  private loadRecord() {
    const templateId = Number(this.id);
    console.log('[BMR] loadRecord called, templateId=', templateId);
    this.recordService.getOrCreate(templateId).subscribe({
      next: (rec) => {
        console.log('[BMR] record loaded:', rec);
        this.recordId = rec.id;
        if (rec.dispensing_sheet && Array.isArray(rec.dispensing_sheet) && rec.dispensing_sheet.length)
          this.dispensingSheet = rec.dispensing_sheet;
        if (rec.cleaning_log && Array.isArray(rec.cleaning_log)) this.cleaningEntries = rec.cleaning_log;
        if (rec.line_clearance) this.lineClearance  = { ...this.lineClearance, ...rec.line_clearance };
        if (rec.ipc_data)       this.ipcData        = { ...this.ipcData,       ...rec.ipc_data };
        if (rec.yield_recon)    this.yieldRecon     = { ...this.yieldRecon,    ...rec.yield_recon };
        if (rec.completion_status === 'Completed') this.bmrCompleted = true;

        // Jump to the first incomplete phase (or last phase if fully completed)
        this.restorePhase();
      },
      error: (err) => {
        console.error('[BMR] loadRecord error:', err);
        this.snack.open('Failed to load BMR record — saves will not persist. Check console.', 'OK', { duration: 5000 });
      }
    });
  }

  private restorePhase() {
    if (this.bmrCompleted) {
      this.activePhase = this.BMR_PHASES.length - 1;
      return;
    }
    // Walk phases in order — land on the first one that isn't complete
    for (let i = 0; i < this.BMR_PHASES.length; i++) {
      if (!this.isPhaseComplete(i)) {
        this.activePhase = i;
        return;
      }
    }
    // All phases complete
    this.activePhase = this.BMR_PHASES.length - 1;
  }

  private loadCanvasPhaseOrder(template: any) {
    const mbrId = this.resolveMbrId(template);
    if (!mbrId) return;

    this.mbrService.getProcessBuilder(mbrId).subscribe({
      next: (res: any) => {
        const phases = this.phaseNamesFromProcessBuilder(res);
        if (!phases.length) return;
        this.BMR_PHASES = phases;
        if (this.activePhase >= this.BMR_PHASES.length) {
          this.activePhase = this.BMR_PHASES.length - 1;
        }
        this.restorePhase();
      },
      error: () => {
        this.BMR_PHASES = BMR_PHASES;
      },
    });
  }

  private resolveMbrId(template: any): number | null {
    const raw = template?.mbr_id ?? template?.mbrId ?? template?.master_mbr_id ?? template?.masterMbrId ?? template?.id;
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? id : null;
  }

  private phaseNamesFromProcessBuilder(res: any): string[] {
    const operations = Array.isArray(res?.operations) ? res.operations : [];
    const phases = operations
      .slice()
      .sort((a: any, b: any) => (a.sequence_no ?? 0) - (b.sequence_no ?? 0))
      .map((op: any) => String(op.operation_name || op.label || '').trim())
      .filter((name: string) => PHASE_ORDER.has(name.toLowerCase()));

    const unique = Array.from(new Set<string>(phases));
    return ['BMR Overview', ...unique.filter(phase => phase.toLowerCase() !== 'bmr overview')];
  }

  private savePhase(patch: any) {
    if (!this.recordId) {
      console.warn('[BMR] savePhase called but recordId is null — record not loaded yet');
      this.snack.open('Record not ready — please wait and try again', '', { duration: 3000 });
      return;
    }
    this.saving = true;
    console.log('[BMR] saving patch:', patch);
    this.recordService.patch(this.recordId, patch).subscribe({
      next: (res) => {
        console.log('[BMR] save success:', res);
        this.saving = false;
        this.snack.open('Saved', '', { duration: 1500 });
      },
      error: (err) => {
        console.error('[BMR] save error:', err);
        this.saving = false;
        this.snack.open('Save failed — ' + (err?.error?.message || err?.message || 'unknown error'), '', { duration: 3000 });
      }
    });
  }

  saveCurrentPhase() {
    this.autoSaveCurrentPhase();
  }

  blankCleaningEntry() {
    return { equipment: '', cleaning_agent: '', method: '', contact_time: '', temperature: '', performed_by: '', verified_by: '', date: '', remarks: '', status: 'Pending' };
  }

  addCleaningEntry() {
    this.cleaningEntries.push(this.blankCleaningEntry());
  }

  removeCleaningEntry(i: number) {
    if (this.cleaningEntries.length > 1) this.cleaningEntries.splice(i, 1);
  }

  searchAssets(term: string = '') {
    this.assetsLoading = true;
    const token = localStorage.getItem('access_token') || '';
    this.http.get<any>(`${environment.apiURL}api/v1/assets?page=1&pageSize=50&search=${encodeURIComponent(term)}`, {
      headers: { 'x-access-token': token }
    }).subscribe({
      next: (res) => {
        const items = res?.items ?? (Array.isArray(res) ? res : []);
        this.assetsList = items.map((a: any) => ({ id: a.id, name: a.name || a.asset_name || a.asset_code || `Asset ${a.id}` }));
        this.assetsLoading = false;
      },
      error: () => { this.assetsLoading = false; }
    });
  }

  isPhaseComplete(phase: number): boolean {
    switch (this.phaseStaticIndex(phase)) {
      case 0:
        return !!this.template && this.dispensingSheet.length > 0 &&
          this.dispensingSheet.every(d =>
            d.tare_weight !== null && d.gross_weight !== null && d.net_weight !== null &&
            !!d.dispensed_by && !!d.checked_by
          );
      case 1:
        return this.cleaningEntries.length > 0 && this.cleaningEntries.every(e =>
          !!(e.equipment && e.cleaning_agent && e.method &&
             e.performed_by && e.verified_by && e.date && e.status !== 'Pending'));
      case 2:
        return !!(this.lineClearance.area && this.lineClearance.performed_by &&
          this.lineClearance.verified_by && this.lineClearance.date &&
          this.lineClearance.checklist.every(c => c.done));
      case 3:
        return !!(this.ipcData.stage && this.ipcData.checked_by && this.ipcData.date &&
          this.ipcData.rows.every(r => r.result && r.status !== 'Pending'));
      case 4:
        return !!(this.yieldRecon.actual_yield && this.yieldRecon.theoretical_yield &&
          this.yieldRecon.performed_by && this.yieldRecon.verified_by && this.yieldRecon.date);
      default:
        return true;
    }
  }

  isCurrentPhase(phaseName: string): boolean {
    return this.currentPhaseName === phaseName;
  }

  get currentPhaseName(): string {
    return this.BMR_PHASES[this.activePhase] || '';
  }

  private phaseStaticIndex(phase: number): number {
    const phaseName = this.BMR_PHASES[phase] || '';
    return PHASE_ORDER.get(phaseName.toLowerCase()) ?? -1;
  }

  setPhase(index: number) {
    // Block forward navigation if current phase is incomplete
    if (index > this.activePhase && !this.isPhaseComplete(this.activePhase)) {
      this.snack.open('Please complete all required fields before proceeding.', 'OK', { duration: 3500 });
      return;
    }
    // Also block skipping ahead past completed phases
    if (index > this.activePhase + 1) {
      // Only allow jumping to already-completed phases
      for (let i = this.activePhase; i < index; i++) {
        if (!this.isPhaseComplete(i)) {
          this.snack.open('Please complete phases in order.', 'OK', { duration: 3000 });
          return;
        }
      }
    }
    this.autoSaveCurrentPhase();
    this.activePhase = index;
  }

  private autoSaveCurrentPhase() {
    if (!this.recordId) return;
    switch (this.phaseStaticIndex(this.activePhase)) {
      case 0: this.savePhase({ dispensing_sheet: this.dispensingSheet }); break;
      case 1: this.savePhase({ cleaning_log: this.cleaningEntries }); break;
      case 2: this.savePhase({ line_clearance: this.lineClearance }); break;
      case 3: this.savePhase({ ipc_data: this.ipcData }); break;
      case 4: this.savePhase({ yield_recon: this.yieldRecon }); break;
    }
  }

  goPreviousPhase() {
    if (this.activePhase > 0) this.setPhase(this.activePhase - 1);
  }

  goNextPhase() {
    if (this.activePhase < this.BMR_PHASES.length - 1) this.setPhase(this.activePhase + 1);
  }

  get hasPreviousPhase(): boolean {
    return this.activePhase > 0;
  }

  get hasNextPhase(): boolean {
    return this.activePhase < this.BMR_PHASES.length - 1;
  }

  private loadProductsAndBatches(currentProductId: any) {
    const token = localStorage.getItem('access_token') || '';
    const headers = { 'x-access-token': token };

    this.http.get<any>(`${environment.apiURL}company/product/esign`, { headers }).subscribe({
      next: (res) => {
        const items = res?.items ?? (Array.isArray(res) ? res : []);
        this.allProducts = items.map((p: any) => ({ id: p.id, name: p.name }));
      }
    });

    if (currentProductId) {
      this.http.get<any>(`${environment.apiURL}company/product-batch/byProductId/${currentProductId}`, { headers }).subscribe({
        next: (res) => {
          const list = Array.isArray(res) ? res : res?.data ?? [];
          this.allBatches = list.map((b: any) => b.batch_no ?? b.batchNo ?? b.id);
        }
      });
    }
  }

  private loadUsers() {
    const token = localStorage.getItem('access_token') || '';
    this.http.get<any>(`${environment.apiURL}company/businessuser/esign`, {
      headers: { 'x-access-token': token }
    }).subscribe({
      next: (res: any) => {
        const list = res?.data ?? (Array.isArray(res) ? res : []);
        this.usersList = list.map((u: any) => u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email || `User ${u.id}`);
      },
      error: () => { this.usersList = []; }
    });
  }

  goEdit() {
    this.router.navigate(['/qms/bmr-templates', this.id, 'edit']);
  }

  calcYield() {
    const th = parseFloat(this.yieldRecon.theoretical_yield) || 0;
    const ac = parseFloat(this.yieldRecon.actual_yield) || 0;
    this.yieldRecon.yield_percentage = th > 0 ? ((ac / th) * 100).toFixed(2) : '';
  }

  get yieldPct(): number {
    return parseFloat(this.yieldRecon.yield_percentage) || 0;
  }

  markCompleted() {
    if (!this.recordId) return;
    this.savePhase({ yield_recon: this.yieldRecon, completion_status: 'Completed', deviation_raised: false });
    this.bmrCompleted = true;
    this.snack.open('BMR marked as Completed — no deviation required.', '', { duration: 3500 });
  }

  raiseDeviation() {
    if (!this.template) return;
    this.savePhase({ yield_recon: this.yieldRecon, completion_status: 'Completed', deviation_raised: true });
    this.router.navigate(['/qms/deviations/new'], {
      queryParams: {
        from_bmr: this.template.id,
        bmr_code: this.template.bmr_code,
        product_id: this.template.product_id,
        batch_no: this.template.batch_no
      }
    });
  }
}
