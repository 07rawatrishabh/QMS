export type NodeType =
  | 'process'
  | 'instruction'
  | 'measure'
  | 'calculate'
  | 'gettext'
  | 'list'
  | 'getdate'
  | 'decision'
  | 'parallel'
  | 'loop'
  | 'matcheck'
  | 'matreturn'
  | 'equipment'
  | 'document'
  | 'sop';

export const NODE_TYPE_PREFIXES: Record<NodeType, string> = {
  process:     'OP',
  instruction: 'INS',
  measure:     'MVL',
  calculate:   'CAL',
  gettext:     'TXT',
  list:        'LST',
  getdate:     'DTE',
  decision:    'DEC',
  parallel:    'PAR',
  loop:        'LOP',
  matcheck:    'MCK',
  matreturn:   'MRT',
  equipment:   'EQP',
  document:    'DOC',
  sop:         'SOP',
};

export const NODE_TYPE_LABELS: Record<NodeType, string> = {
  process:     'Operation',
  instruction: 'Instruction',
  measure:     'Measure Value',
  calculate:   'Calculate Value',
  gettext:     'Get Text',
  list:        'Checklist',
  getdate:     'Get Date',
  decision:    'Decision',
  parallel:    'Parallel Flow',
  loop:        'Loop',
  matcheck:    'Material Check',
  matreturn:   'Material Return',
  equipment:   'Equipment / Asset',
  document:    'Document / Record',
  sop:         'SOP Reference',
};

export const NODE_TYPE_ICONS: Record<NodeType, string> = {
  process:     'fact_check',
  instruction: 'assignment',
  measure:     'straighten',
  calculate:   'calculate',
  gettext:     'text_fields',
  list:        'checklist',
  getdate:     'event',
  decision:    'call_split',
  parallel:    'account_tree',
  loop:        'loop',
  matcheck:    'inventory_2',
  matreturn:   'assignment_return',
  equipment:   'precision_manufacturing',
  document:    'description',
  sop:         'menu_book',
};

export interface ToolboxItem {
  type: NodeType;
  label: string;
  icon: string;
  category: 'process' | 'flow' | 'activity' | 'material' | 'resource' | 'document';
  description: string;
}

export const TOOLBOX_ITEMS: ToolboxItem[] = [
  // Flow control
  { type: 'decision',    label: 'Decision',          icon: 'call_split',              category: 'flow',     description: 'Branch on a condition (Yes/No, Pass/Fail)' },
  { type: 'parallel',    label: 'Parallel Flow',     icon: 'account_tree',            category: 'flow',     description: 'Run multiple lanes simultaneously' },
  { type: 'loop',        label: 'Loop / Retry',      icon: 'loop',                    category: 'flow',     description: 'Repeat steps until a condition is met' },
  // Activities / data collection
  { type: 'instruction', label: 'Instruction',       icon: 'assignment',              category: 'activity', description: 'Operator task with step-by-step instructions' },
  { type: 'measure',     label: 'Measure Value',     icon: 'straighten',              category: 'activity', description: 'Record a measurement with min/target/max limits' },
  { type: 'calculate',   label: 'Calculate',         icon: 'calculate',               category: 'activity', description: 'Compute a value from a formula' },
  { type: 'gettext',     label: 'Get Text',          icon: 'text_fields',             category: 'activity', description: 'Capture free-text input from the operator' },
  { type: 'list',        label: 'Checklist',         icon: 'checklist',               category: 'activity', description: 'Operator checklist — all items must be ticked' },
  { type: 'getdate',     label: 'Get Date',          icon: 'event',                   category: 'activity', description: 'Capture a date or date+time value' },
  // Materials (linked to master data)
  { type: 'matcheck',    label: 'Material Check',    icon: 'inventory_2',             category: 'material', description: 'Verify and dispense a material from master data' },
  { type: 'matreturn',   label: 'Material Return',   icon: 'assignment_return',       category: 'material', description: 'Return excess material back to store' },
  // Resources (linked to asset registry)
  { type: 'equipment',   label: 'Equipment / Asset', icon: 'precision_manufacturing', category: 'resource', description: 'Use or operate equipment from the asset registry' },
  // Documents (linked to document system)
  { type: 'sop',         label: 'SOP Reference',     icon: 'menu_book',               category: 'document', description: 'Reference an approved SOP from the document system' },
  { type: 'document',    label: 'Document / Record', icon: 'description',             category: 'document', description: 'Fill, sign, or attach a batch record or form' },
];
