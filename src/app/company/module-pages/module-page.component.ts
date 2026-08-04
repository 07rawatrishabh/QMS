import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

interface QuickLink { label: string; route: string; icon: string; }
interface PreviewField { label: string; value: string; span?: number; }
interface PreviewSection { title: string; description: string; fields: PreviewField[]; }
interface PreviewColumn { key: string; label: string; }
interface PreviewTable { title: string; description: string; columns: PreviewColumn[]; rows: Array<Record<string, string>>; }
interface ModulePreset { status?: string; intro?: string; steps?: string[]; sections?: PreviewSection[]; tables?: PreviewTable[]; }

const PRESETS: Record<string, ModulePreset> = {
  purchase: {
    status: 'Reference Ready',
    intro: 'Core procurement header, supplier, and line-item fields have been lifted from the sample ERP page.',
    sections: [
      { title: 'Purchase Header', description: 'Commercial and planning controls.',
        fields: [
          { label: 'PO Number', value: 'PO-2026-0142' }, { label: 'PO Date', value: '2026-04-09' },
          { label: 'Plant', value: 'Ahmedabad OSD-01' }, { label: 'Department', value: 'Warehouse' },
          { label: 'Vendor Code', value: 'V001' }, { label: 'Vendor Name', value: 'ABC Pharma Chemicals' },
          { label: 'Required Date', value: '2026-04-16' }, { label: 'Incoterms', value: 'FOR Ahmedabad' },
        ] },
    ],
    tables: [
      { title: 'PO Lines', description: 'Material-level commercial and storage details.',
        columns: [{ key: 'code', label: 'Code' }, { key: 'name', label: 'Material' }, { key: 'qty', label: 'Qty' }, { key: 'uom', label: 'UOM' }, { key: 'rate', label: 'Rate' }, { key: 'storage', label: 'Storage' }],
        rows: [
          { code: 'RM-API-001', name: 'Paracetamol IP', qty: '200', uom: 'KG', rate: '350', storage: '20-25C' },
          { code: 'RM-EXC-014', name: 'MCC 102', qty: '300', uom: 'KG', rate: '82', storage: 'Ambient' },
        ] },
    ],
  },
  grn: {
    status: 'Reference Ready',
    intro: 'Receipt, transport, QC hold, and lot-level traceability are now represented here.',
    sections: [
      { title: 'Receipt Header', description: 'Inbound document and warehouse controls.',
        fields: [
          { label: 'GRN Number', value: 'GRN-2026-0043' }, { label: 'PO Number', value: 'PO-2026-0142' },
          { label: 'Plant', value: 'Ahmedabad OSD-01' }, { label: 'Warehouse', value: 'RM Warehouse-01' },
          { label: 'Gate Entry', value: 'GE-0166' }, { label: 'Invoice Number', value: 'INV-447' },
          { label: 'Sampling Required', value: 'Yes' }, { label: 'QC Hold', value: 'Yes' },
        ] },
    ],
    tables: [
      { title: 'Received Lots', description: 'Acceptance and batch traceability.',
        columns: [{ key: 'code', label: 'Material' }, { key: 'received', label: 'Received' }, { key: 'accepted', label: 'Accepted' }, { key: 'vendorBatch', label: 'Vendor Batch' }, { key: 'internalBatch', label: 'Internal Batch' }, { key: 'containers', label: 'Containers' }],
        rows: [{ code: 'RM-API-001', received: '198', accepted: '198', vendorBatch: 'API-332', internalBatch: 'INT-API-332', containers: '8' }] },
    ],
  },
  dispensing: {
    status: 'Reference Ready',
    intro: 'The screen now reflects cleanliness, line-clearance, FEFO, and weighment controls from the reference flow.',
    sections: [
      { title: 'Dispensing Header', description: 'Controlled material issue context.',
        fields: [
          { label: 'Slip Number', value: 'DSP-240902' }, { label: 'Batch No', value: 'B240902' },
          { label: 'BMR No', value: 'BMR-240902' }, { label: 'Product', value: 'PARI-CAP 250' },
          { label: 'Room', value: 'Room-101' }, { label: 'Shift', value: 'A' },
          { label: 'Cleanliness', value: 'Clean' }, { label: 'Line Clearance', value: 'Completed' },
        ] },
    ],
    tables: [
      { title: 'Dispensed Lines', description: 'Issue quantity, FEFO, and scale controls.',
        columns: [{ key: 'code', label: 'Material' }, { key: 'requiredQty', label: 'Required' }, { key: 'batchNo', label: 'Batch' }, { key: 'actualQty', label: 'Actual' }, { key: 'scaleId', label: 'Scale' }, { key: 'fefoRank', label: 'FEFO' }],
        rows: [
          { code: 'RM-API-001', requiredQty: '120 KG', batchNo: 'INT-API-332', actualQty: '59.8 KG', scaleId: 'SC-01', fefoRank: '1' },
          { code: 'RM-EXC-014', requiredQty: '40 KG', batchNo: 'INT-EXC-110', actualQty: '20 KG', scaleId: 'SC-02', fefoRank: '1' },
        ] },
    ],
  },
  'batch-manufacturing': {
    status: 'Reference Ready',
    intro: 'This placeholder now shows the wizard-style BMR structure from the sample frontend.',
    steps: ['Header', 'Sifting', 'Granulation', 'Drying', 'Blending', 'Compression', 'Coating', 'Reconciliation', 'Review'],
    sections: [
      { title: 'Batch Header', description: 'Manufacturing order context and execution identity.',
        fields: [
          { label: 'Batch No', value: 'B240901' }, { label: 'BMR No', value: 'BMR-240901' },
          { label: 'Product', value: 'PARI-TAB 500' }, { label: 'Strength', value: '500 mg' },
          { label: 'Batch Size', value: '120000' }, { label: 'Route', value: 'RT-OSD-TAB-01' },
          { label: 'Compression Machine', value: 'CMP-001' }, { label: 'Coating Pan', value: 'PAN-001' },
        ] },
    ],
    tables: [
      { title: 'Compression IPQC', description: 'Representative in-process checks.',
        columns: [{ key: 'time', label: 'Time' }, { key: 'weight', label: 'Weight' }, { key: 'hardness', label: 'Hardness' }, { key: 'thickness', label: 'Thickness' }, { key: 'result', label: 'Result' }],
        rows: [
          { time: '09:00', weight: '648', hardness: '7.1', thickness: '4.2', result: 'Pass' },
          { time: '10:00', weight: '651', hardness: '7.0', thickness: '4.2', result: 'Pass' },
        ] },
    ],
  },
  packing: {
    status: 'Reference Ready',
    intro: 'Artwork versioning, PM issue, and packing reconciliation are now visible on this scaffold page.',
    sections: [
      { title: 'Packing Header', description: 'Line, product, and pack configuration.',
        fields: [
          { label: 'Packing No', value: 'PK-240903' }, { label: 'Batch', value: 'B240903' },
          { label: 'Product', value: 'PARI-TAB M' }, { label: 'Pack Type', value: 'Blister' },
          { label: 'Pack Size', value: '10 x 10' }, { label: 'Line', value: 'Packing Line 2' },
          { label: 'Foil Version', value: 'V5' }, { label: 'Carton Version', value: 'V3' },
        ] },
    ],
    tables: [
      { title: 'Packing Material Lines', description: 'Issued, used, returned, and damaged PM quantities.',
        columns: [{ key: 'code', label: 'Code' }, { key: 'desc', label: 'Description' }, { key: 'issued', label: 'Issued' }, { key: 'used', label: 'Used' }, { key: 'returned', label: 'Returned' }, { key: 'damaged', label: 'Damaged' }],
        rows: [
          { code: 'PM-FOIL-021', desc: 'Printed Foil', issued: '700', used: '640', returned: '40', damaged: '20' },
          { code: 'PM-CART-022', desc: 'Carton', issued: '650', used: '620', returned: '20', damaged: '10' },
        ] },
    ],
  },
  release: {
    status: 'Reference Ready',
    intro: 'Release now carries checklist, decision, and sign-off fields from the sample ERP.',
    sections: [
      { title: 'Release Decision', description: 'Disposition and reviewer controls.',
        fields: [
          { label: 'Release No', value: 'REL-240903' }, { label: 'Release Type', value: 'FG Release' },
          { label: 'Batch', value: 'B240903' }, { label: 'Product', value: 'PARI-TAB M' },
          { label: 'QA Reviewer', value: 'QA Manager' }, { label: 'QC Reviewer', value: 'QC Manager' },
          { label: 'Decision', value: 'Hold' }, { label: 'E-Sign', value: 'Yes' },
        ] },
    ],
    tables: [
      { title: 'Release Checklist', description: 'Pre-release evidence and completion state.',
        columns: [{ key: 'item', label: 'Item' }, { key: 'required', label: 'Required' }, { key: 'completed', label: 'Completed' }, { key: 'reference', label: 'Reference' }],
        rows: [
          { item: 'BMR complete', required: 'Yes', completed: 'Yes', reference: 'BMR-240903' },
          { item: 'QC results approved', required: 'Yes', completed: 'Yes', reference: 'QC-240903' },
          { item: 'Deviations closed', required: 'Yes', completed: 'No', reference: 'DV-0091' },
        ] },
    ],
  },
  'audit-trail': {
    status: 'Reference Ready',
    intro: 'The sample filter and audit row model has been added here so the page is no longer empty.',
    sections: [
      { title: 'Audit Filters', description: 'Scoped audit review controls.',
        fields: [
          { label: 'Module', value: 'Transactions' }, { label: 'Plant', value: 'Ahmedabad OSD-01' },
          { label: 'Action Type', value: 'Approve' }, { label: 'Screen', value: 'Dispensing' },
        ] },
    ],
    tables: [
      { title: 'Audit Rows', description: 'Before/after value history.',
        columns: [{ key: 'time', label: 'Time' }, { key: 'record', label: 'Record' }, { key: 'user', label: 'User' }, { key: 'action', label: 'Action' }, { key: 'oldValue', label: 'Old' }, { key: 'newValue', label: 'New' }],
        rows: [
          { time: '2026-04-09 09:10', record: 'DSP-240902', user: 'qa.approver', action: 'Approve', oldValue: 'Checked', newValue: 'Approved' },
          { time: '2026-04-09 10:22', record: 'DV-0091', user: 'qa.exec', action: 'Modify', oldValue: 'Draft', newValue: 'Under Review' },
        ] },
    ],
  },
  'plant-specific-routing': {
    status: 'Reference Ready',
    intro: 'Plant-specific stage routing and exception rules are now described on this workflow scaffold.',
    sections: [
      { title: 'Route Header', description: 'Routing applicability fields.',
        fields: [
          { label: 'Route Code', value: 'RT-OSD-TAB-01' }, { label: 'Plant', value: 'Ahmedabad OSD-01' },
          { label: 'Dosage Form', value: 'Tablet' }, { label: 'Product Family', value: 'Tablet Family' },
        ] },
    ],
    tables: [
      { title: 'Route Steps', description: 'Stage, area, approval, and exception mapping.',
        columns: [{ key: 'stage', label: 'Stage' }, { key: 'area', label: 'Area' }, { key: 'equipment', label: 'Equipment' }, { key: 'ipqc', label: 'IPQC' }, { key: 'approval', label: 'Approval' }, { key: 'exception', label: 'Exception' }],
        rows: [
          { stage: 'Dispensing', area: 'Dispensing Area', equipment: 'Sifter', ipqc: 'No', approval: 'Yes', exception: 'Missing FEFO' },
          { stage: 'Granulation', area: 'Granulation Area', equipment: 'RMG', ipqc: 'Yes', approval: 'No', exception: 'LOD out of limit' },
          { stage: 'Packing', area: 'Packing Area', equipment: 'Blister Machine', ipqc: 'Yes', approval: 'Yes', exception: 'Artwork mismatch' },
        ] },
    ],
  },
  'bmr-bpr-templates': {
    status: 'Reference Ready',
    intro: 'Template identity, workflow, signature policy, and section structure are now visible here.',
    sections: [
      { title: 'Template Header', description: 'Execution template metadata.',
        fields: [
          { label: 'Template Code', value: 'BMR-TAB-500' }, { label: 'Template Name', value: 'BMR Tablet 500mg' },
          { label: 'Template Type', value: 'BMR' }, { label: 'Version', value: 'V2' },
          { label: 'Workflow', value: 'WF-BMR-STD' }, { label: 'Output Format', value: 'PDF' },
          { label: 'Signature Policy', value: 'Dual Sign' }, { label: 'Linked SOP', value: 'SOP-BMR-001' },
        ] },
    ],
    tables: [
      { title: 'Template Sections', description: 'Execution sections to support in future implementation.',
        columns: [{ key: 'name', label: 'Section' }, { key: 'sequence', label: 'Sequence' }],
        rows: [
          { name: 'Batch Header', sequence: '1' }, { name: 'Dispensing', sequence: '2' }, { name: 'Granulation', sequence: '3' },
          { name: 'Compression', sequence: '4' }, { name: 'IPQC', sequence: '5' }, { name: 'Reconciliation', sequence: '6' },
        ] },
    ],
  },
  'scada-plc-mes': {
    status: 'Reference Ready',
    intro: 'Integration tag mapping and store-field configuration from the sample has been added.',
    sections: [
      { title: 'Integration Header', description: 'Connection identity and scope.',
        fields: [
          { label: 'Integration Code', value: 'SCADA-OSD-01' }, { label: 'Plant', value: 'Ahmedabad OSD-01' },
          { label: 'Equipment', value: 'CMP-001' }, { label: 'Status', value: 'Active' },
        ] },
    ],
    tables: [
      { title: 'Tag Mappings', description: 'Parameter-to-tag integration mapping.',
        columns: [{ key: 'parameter', label: 'Parameter' }, { key: 'tag', label: 'Tag' }, { key: 'unit', label: 'Unit' }, { key: 'frequency', label: 'Frequency' }, { key: 'storeField', label: 'Store Field' }],
        rows: [
          { parameter: 'FBD Inlet Temp', tag: 'FBD_01_TEMP_IN', unit: 'C', frequency: '5 sec', storeField: 'drying.inlet' },
          { parameter: 'RMG Impeller Speed', tag: 'RMG_02_IMP_SPD', unit: 'rpm', frequency: '2 sec', storeField: 'granulation.impeller' },
          { parameter: 'Compression Output Count', tag: 'CMP_01_OUT_CNT', unit: 'Nos', frequency: '1 sec', storeField: 'compression.goodCount' },
        ] },
    ],
  },
};

@Component({
  selector: 'app-module-page',
  templateUrl: './module-page.component.html',
  styleUrl: './module-page.component.scss',
})
export class ModulePageComponent {
  readonly title: string;
  readonly service: string;
  readonly description: string;
  readonly highlights: string[];
  readonly quickLinks: QuickLink[];
  readonly status: string;
  readonly intro: string;
  readonly steps: string[];
  readonly sections: PreviewSection[];
  readonly tables: PreviewTable[];

  constructor(private route: ActivatedRoute) {
    const data = this.route.snapshot.data as { title?: string; service?: string; description?: string; highlights?: string[]; quickLinks?: QuickLink[]; status?: string; };
    const preset = PRESETS[this.route.snapshot.routeConfig?.path || ''] || {};
    this.title = data.title || 'Module Placeholder';
    this.service = data.service || 'Service';
    this.description = data.description || 'This module scaffold is ready for detailed implementation.';
    this.highlights = data.highlights || [];
    this.quickLinks = data.quickLinks || [];
    this.status = preset.status || data.status || (this.quickLinks.length ? 'Mapped Module' : 'Placeholder Ready');
    this.intro = preset.intro || '';
    this.steps = preset.steps || [];
    this.sections = preset.sections || [];
    this.tables = preset.tables || [];
  }
}
