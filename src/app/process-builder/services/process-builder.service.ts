import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { ProcessFlow, ProcessNode, Connection, DraftConnection } from '../models/process-flow.model';
import { NodeType, NODE_TYPE_PREFIXES, NODE_TYPE_LABELS, ToolboxItem } from '../models/node-type.enum';
import { ApiService } from '../../service/api.service';

export interface ContextMenuState {
  nodeId: string;
  x: number;
  y: number;
}

@Injectable({ providedIn: 'root' })
export class ProcessBuilderService {

  private counters: Partial<Record<NodeType, number>> = {};
  private readonly defaultMbrPhases = [
    { label: 'BMR Overview',             stepCount: 0 },
    { label: 'Weigh & Dispense',         stepCount: 0 },
    { label: 'Equipment Cleaning Log',   stepCount: 0 },
    { label: 'Line Clearance Checklist', stepCount: 0 },
    { label: 'IPC Data Sheet',           stepCount: 0 },
    { label: 'Yield Reconciliation',     stepCount: 0 },
  ];

  // When set, the process builder operates in MBR mode:
  // loads/saves to /api/mbr/:mbrId/process-builder instead of /api/process-flows
  mbrId: number | null = null;
  mbrTitle: string = '';
  mbrStatus: string = '';
  mbrEffectiveFrom: string = '';
  mbrEffectiveTo: string = '';
  private newMbrMode = false;

  constructor(private api: ApiService) {}

  isBmrOverviewNode(node: ProcessNode | null | undefined): boolean {
    return node?.label?.trim().toLowerCase() === 'bmr overview';
  }

  private flow$ = new BehaviorSubject<ProcessFlow>(this.emptyFlow());
  readonly flow = this.flow$.asObservable();

  private selectedNodeId$ = new BehaviorSubject<string | null>(null);
  readonly selectedNodeId = this.selectedNodeId$.asObservable();

  private selectedConnectionId$ = new BehaviorSubject<string | null>(null);
  readonly selectedConnectionId = this.selectedConnectionId$.asObservable();

  private draftConnection$ = new BehaviorSubject<DraftConnection | null>(null);
  readonly draftConnection = this.draftConnection$.asObservable();

  private contextMenu$ = new BehaviorSubject<ContextMenuState | null>(null);
  readonly contextMenu = this.contextMenu$.asObservable();

  openContextMenu(state: ContextMenuState): void { this.contextMenu$.next(state); }
  closeContextMenu(): void { this.contextMenu$.next(null); }
  getContextMenuNodeId(): string | null { return this.contextMenu$.getValue()?.nodeId ?? null; }

  private pendingDrop: ToolboxItem | null = null;
  setPendingDrop(item: ToolboxItem | null): void { this.pendingDrop = item; }
  getPendingDrop(): ToolboxItem | null { return this.pendingDrop; }

  private undoStack: ProcessFlow[] = [];
  private redoStack: ProcessFlow[] = [];

  private canUndo$ = new BehaviorSubject<boolean>(false);
  readonly canUndo = this.canUndo$.asObservable();

  private canRedo$ = new BehaviorSubject<boolean>(false);
  readonly canRedo = this.canRedo$.asObservable();

  private updateUndoRedoState(): void {
    this.canUndo$.next(this.undoStack.length > 0);
    this.canRedo$.next(this.redoStack.length > 0);
  }

  private syncSelectionState(flow: ProcessFlow): void {
    const selectedNodeId = this.selectedNodeId$.getValue();
    if (selectedNodeId && !flow.nodes.some(node => node.id === selectedNodeId)) {
      this.selectedNodeId$.next(null);
    }

    const selectedConnectionId = this.selectedConnectionId$.getValue();
    if (selectedConnectionId && !flow.connections.some(connection => connection.id === selectedConnectionId)) {
      this.selectedConnectionId$.next(null);
    }
  }

  private commitFlow(flow: ProcessFlow): void {
    const nextFlow = this.isMbrBuilderMode() ? this.withMbrOperationSequence(flow) : flow;
    this.flow$.next(nextFlow);
    this.syncSelectionState(nextFlow);
  }

  private withMbrOperationSequence(flow: ProcessFlow): ProcessFlow {
    const orderedNodes = this.orderMbrOperationNodes(flow);
    const sequenceById = new Map<string, number>();
    orderedNodes.forEach((node, index) => sequenceById.set(node.id, index + 1));

    const nodes = flow.nodes.map(node => {
      const sequenceNo = sequenceById.get(node.id);
      if (!sequenceNo || node.config?.['sequenceNo'] === sequenceNo) return node;
      return {
        ...node,
        config: {
          ...node.config,
          sequenceNo,
        },
      };
    });

    return { ...flow, nodes };
  }

  private orderMbrOperationNodes(flow: ProcessFlow): ProcessNode[] {
    const nodes = flow.nodes.slice();
    if (!nodes.length) return [];

    const byId = new Map(nodes.map(node => [node.id, node]));
    const outgoing = new Map<string, Connection[]>();
    const incomingCount = new Map<string, number>();

    for (const node of nodes) incomingCount.set(node.id, 0);

    flow.connections.forEach((connection, index) => {
      if (!byId.has(connection.fromNodeId) || !byId.has(connection.toNodeId)) return;
      const list = outgoing.get(connection.fromNodeId) ?? [];
      list.push(connection);
      outgoing.set(connection.fromNodeId, list);
      incomingCount.set(connection.toNodeId, (incomingCount.get(connection.toNodeId) ?? 0) + 1);
      (connection as any).__order = index;
    });

    for (const list of outgoing.values()) {
      list.sort((a, b) => ((a as any).__order ?? 0) - ((b as any).__order ?? 0));
    }

    const preferredStart = nodes.find(node => node.label.trim().toLowerCase() === 'bmr overview');
    const firstWithoutIncoming = nodes.find(node => (incomingCount.get(node.id) ?? 0) === 0);
    const start = preferredStart ?? firstWithoutIncoming ?? nodes[0];
    const ordered: ProcessNode[] = [];
    const visited = new Set<string>();

    const visit = (node: ProcessNode): void => {
      if (visited.has(node.id)) return;
      visited.add(node.id);
      ordered.push(node);

      for (const connection of outgoing.get(node.id) ?? []) {
        const target = byId.get(connection.toNodeId);
        if (target) visit(target);
      }
    };

    visit(start);

    for (const node of nodes) {
      if (!visited.has(node.id)) visit(node);
    }

    return ordered;
  }

  private rebuildCounters(nodes: ProcessNode[]): void {
    this.counters = {};

    for (const node of nodes) {
      const prefix = NODE_TYPE_PREFIXES[node.type];
      if (!node.id.startsWith(prefix + '-')) continue;

      const numericPart = Number.parseInt(node.id.slice(prefix.length + 1), 10);
      if (Number.isNaN(numericPart)) continue;

      this.counters[node.type] = Math.max(this.counters[node.type] ?? 0, numericPart);
    }
  }

  getFlow(): ProcessFlow { return this.flow$.getValue(); }

  private emptyFlow(): ProcessFlow {
    return {
      id: this.uid(),
      name: 'New Process',
      version: '1.0',
      nodes: [],
      connections: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  private uid(): string {
    return Math.random().toString(36).slice(2, 10);
  }

  private nextId(type: NodeType): string {
    const prefix = NODE_TYPE_PREFIXES[type];
    this.counters[type] = (this.counters[type] ?? 0) + 1;
    return `${prefix}-${this.counters[type]}`;
  }

  private pushUndo(): void {
    this.undoStack.push(JSON.parse(JSON.stringify(this.flow$.getValue())));
    this.redoStack = [];
    this.updateUndoRedoState();
  }

  undo(): void {
    if (!this.undoStack.length) return;
    this.redoStack.push(JSON.parse(JSON.stringify(this.flow$.getValue())));
    this.commitFlow(this.undoStack.pop()!);
    this.updateUndoRedoState();
    this.setDraftConnection(null);
  }

  redo(): void {
    if (!this.redoStack.length) return;
    this.undoStack.push(JSON.parse(JSON.stringify(this.flow$.getValue())));
    this.commitFlow(this.redoStack.pop()!);
    this.updateUndoRedoState();
    this.setDraftConnection(null);
  }

  addNode(type: NodeType, x: number, y: number, label?: string, config: Record<string, any> = {}): ProcessNode | null {
    const nodeLabel = label || NODE_TYPE_LABELS[type];
    if (type === 'process' && this.hasProcessNodeLabel(nodeLabel)) {
      return null;
    }

    this.pushUndo();
    const node: ProcessNode = {
      id: this.nextId(type),
      type,
      label: nodeLabel,
      position: { x, y },
      size: this.defaultSize(type),
      config,
      configured: this.isNodeConfigured(type, config),
    };
    const flow = this.getFlow();
    this.commitFlow({ ...flow, nodes: [...flow.nodes, node], updatedAt: new Date() });
    return node;
  }

  private hasProcessNodeLabel(label: string): boolean {
    const normalized = label.trim().toLowerCase();
    return this.getFlow().nodes.some(node =>
      node.type === 'process' && node.label.trim().toLowerCase() === normalized
    );
  }

  private defaultSize(type: NodeType): { width: number; height: number } {
    if (type === 'parallel')  return { width: 400, height: 200 };
    if (type === 'process')   return { width: 280, height: 86 };
    if (type === 'decision')  return { width: 180, height: 100 };
    if (type === 'equipment') return { width: 220, height: 110 };
    if (type === 'sop')       return { width: 220, height: 110 };
    return { width: 200, height: 100 };
  }

  private lastPushedForDrag: string | null = null;

  startNodePositionDrag(id: string): void {
    if (this.lastPushedForDrag !== id) {
      this.pushUndo();
      this.lastPushedForDrag = id;
    }
  }

  endNodePositionDrag(): void {
    this.lastPushedForDrag = null;
  }

  updateNodePosition(id: string, x: number, y: number): void {
    const flow = this.getFlow();
    if (!flow.nodes.some(n => n.id === id)) return;
    const nodes = flow.nodes.map(n => n.id === id ? { ...n, position: { x, y } } : n);
    this.commitFlow({ ...flow, nodes, updatedAt: new Date() });
  }

  assignNodeRole(id: string, role: { id: number | string; name: string } | null): void {
    const flow = this.getFlow();
    const node = flow.nodes.find(n => n.id === id);
    if (!node) return;
    if (JSON.stringify(node.assignedRole) === JSON.stringify(role)) return;
    this.pushUndo();
    const nodes = flow.nodes.map(n => n.id === id ? { ...n, assignedRole: role ?? undefined } : n);
    this.commitFlow({ ...flow, nodes, updatedAt: new Date() });
  }

  duplicateNode(id: string): void {
    const flow = this.getFlow();
    const source = flow.nodes.find(n => n.id === id);
    if (!source) return;
    this.pushUndo();
    const newNode: ProcessNode = {
      ...JSON.parse(JSON.stringify(source)),
      id: this.nextId(source.type),
      position: { x: source.position.x + 40, y: source.position.y + 40 },
    };
    this.commitFlow({ ...flow, nodes: [...flow.nodes, newNode], updatedAt: new Date() });
    this.selectNode(newNode.id);
  }

  updateNodeConfig(id: string, config: Record<string, any>): void {
    const flow = this.getFlow();
    const currentNode = flow.nodes.find(n => n.id === id);
    if (!currentNode) return;

    const normalizedConfig = { ...config };
    const configured = this.isNodeConfigured(currentNode.type, normalizedConfig);
    if (JSON.stringify(currentNode.config) === JSON.stringify(normalizedConfig) && currentNode.configured === configured) {
      return;
    }

    this.pushUndo();
    const nodes = flow.nodes.map(n =>
      n.id === id ? { ...n, config: normalizedConfig, configured } : n
    );
    this.commitFlow({ ...flow, nodes, updatedAt: new Date() });
  }

  updateNodeLabel(id: string, label: string): void {
    const flow = this.getFlow();
    const currentNode = flow.nodes.find(n => n.id === id);
    if (!currentNode || currentNode.label === label) return;

    this.pushUndo();
    const nodes = flow.nodes.map(n => n.id === id ? { ...n, label } : n);
    this.commitFlow({ ...flow, nodes, updatedAt: new Date() });
  }

  deleteNode(id: string): void {
    const flow = this.getFlow();
    const node = flow.nodes.find(n => n.id === id);
    if (!node || this.isBmrOverviewNode(node)) return;

    this.pushUndo();
    const nodes = flow.nodes.filter(n => n.id !== id);
    const connections = flow.connections.filter(c => c.fromNodeId !== id && c.toNodeId !== id);
    this.commitFlow({ ...flow, nodes, connections, updatedAt: new Date() });
    if (this.selectedNodeId$.getValue() === id) this.selectedNodeId$.next(null);
  }

  addConnection(conn: Omit<Connection, 'id'>): void {
    const flow = this.getFlow();
    if (conn.fromNodeId === conn.toNodeId) return;

    const duplicate = flow.connections.find(
      c => c.fromNodeId === conn.fromNodeId && c.fromPort === conn.fromPort &&
           c.toNodeId === conn.toNodeId && c.toPort === conn.toPort
    );
    if (duplicate) return;

    // Enforce max-1-outgoing per source node and max-1-incoming per target node
    const sourceAlreadyHasOutgoing = flow.connections.some(c => c.fromNodeId === conn.fromNodeId);
    if (sourceAlreadyHasOutgoing) return;

    const targetAlreadyHasIncoming = flow.connections.some(c => c.toNodeId === conn.toNodeId);
    if (targetAlreadyHasIncoming) return;

    this.pushUndo();
    const connection: Connection = { id: this.uid(), ...conn };
    this.commitFlow({ ...flow, connections: [...flow.connections, connection], updatedAt: new Date() });
  }

  updateConnectionLabel(id: string, label: string): void {
    const flow = this.getFlow();
    const currentConnection = flow.connections.find(c => c.id === id);
    if (!currentConnection || currentConnection.label === label) return;

    this.pushUndo();
    const connections = flow.connections.map(c => c.id === id ? { ...c, label } : c);
    this.commitFlow({ ...flow, connections, updatedAt: new Date() });
  }

  deleteConnection(id: string): void {
    const flow = this.getFlow();
    if (!flow.connections.some(c => c.id === id)) return;

    this.pushUndo();
    const connections = flow.connections.filter(c => c.id !== id);
    this.commitFlow({ ...flow, connections, updatedAt: new Date() });
    if (this.selectedConnectionId$.getValue() === id) this.selectedConnectionId$.next(null);
  }

  selectNode(id: string | null): void {
    this.selectedNodeId$.next(id);
    if (id) this.selectedConnectionId$.next(null);
  }

  selectConnection(id: string | null): void {
    this.selectedConnectionId$.next(id);
    if (id) this.selectedNodeId$.next(null);
  }

  setDraftConnection(draft: DraftConnection | null): void {
    this.draftConnection$.next(draft);
  }

  getDraftConnection(): DraftConnection | null {
    return this.draftConnection$.getValue();
  }

  updateProcessName(name: string): void {
    const flow = this.getFlow();
    const nextName = name.trim() || 'New Process';
    if (flow.name === nextName) return;

    this.pushUndo();
    this.commitFlow({ ...flow, name: nextName, updatedAt: new Date() });
  }

  exportJson(): string {
    return JSON.stringify(this.getFlow(), null, 2);
  }

  importJson(json: string): void {
    try {
      const rawFlow = JSON.parse(json) as Partial<ProcessFlow> & Record<string, any>;
      const flow: ProcessFlow = {
        id: rawFlow.id ?? this.uid(),
        name: rawFlow.name ?? 'Imported Process',
        version: rawFlow.version ?? '1.0',
        nodes: Array.isArray(rawFlow.nodes) ? rawFlow.nodes : [],
        connections: Array.isArray(rawFlow.connections) ? rawFlow.connections : [],
        createdAt: rawFlow.createdAt ? new Date(rawFlow.createdAt) : new Date(),
        updatedAt: rawFlow.updatedAt ? new Date(rawFlow.updatedAt) : new Date(),
      };
      this.undoStack = [];
      this.redoStack = [];
      this.rebuildCounters(flow.nodes);
      this.commitFlow(flow);
      this.selectedNodeId$.next(null);
      this.selectedConnectionId$.next(null);
      this.setDraftConnection(null);
      this.pendingDrop = null;
      this.updateUndoRedoState();
    } catch { /* invalid JSON – silently ignore */ }
  }

  reset(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.counters = {};
    this.commitFlow(this.emptyFlow());
    this.selectedNodeId$.next(null);
    this.selectedConnectionId$.next(null);
    this.setDraftConnection(null);
    this.pendingDrop = null;
    this.updateUndoRedoState();
  }

  startNewMbrProcessBuilder(): void {
    this.mbrId = null;
    this.newMbrMode = true;
    this.mbrTitle = '';
    this.mbrStatus = 'draft';
    this.mbrEffectiveFrom = '';
    this.mbrEffectiveTo = '';

    const nodes = this.createDefaultMbrPhaseNodes();
    const flow: ProcessFlow = {
      id: this.uid(),
      name: 'New MBR',
      version: '1.0',
      nodes,
      connections: this.createSequentialConnections(nodes),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.undoStack = [];
    this.redoStack = [];
    this.counters = {};
    this.rebuildCounters(nodes);
    this.commitFlow(flow);
    this.selectedNodeId$.next(null);
    this.selectedConnectionId$.next(null);
    this.setDraftConnection(null);
    this.pendingDrop = null;
    this.updateUndoRedoState();
  }

  // ─── Backend API ─────────────────────────────────────────────────────────

  private isNodeConfigured(type: NodeType, config: Record<string, any>): boolean {
    const str = (key: string) => !!config[key]?.toString().trim();
    switch (type) {
      case 'instruction':
        return str('title');
      case 'measure':
        return str('paramName') && str('unit');
      case 'calculate':
        return str('formula') && str('outputVar');
      case 'gettext':
        return str('label');
      case 'list':
        return str('title') && Array.isArray(config['items']) &&
               config['items'].filter((i: string) => !!i?.trim()).length > 0;
      case 'getdate':
        return str('label');
      case 'matcheck':
        return !!(config['materialId'] || str('materialName'));
      case 'matreturn':
        return !!(config['materialId'] || str('materialName'));
      case 'equipment':
        return !!(config['assetId'] || str('assetName'));
      case 'sop':
        return !!(config['sopId'] || str('sopName'));
      case 'document':
        return str('docType') && str('docTitle');
      case 'decision':
        return Array.isArray(config['branches']) &&
               config['branches'].filter((b: string) => !!b?.trim()).length >= 2;
      case 'parallel':
        return Array.isArray(config['lanes']) &&
               config['lanes'].filter((l: string) => !!l?.trim()).length >= 2;
      case 'loop':
        return str('loopCondition') && str('exitCondition');
      default:
        return Object.values(config).some(v => {
          if (typeof v === 'string') return v.trim().length > 0;
          if (Array.isArray(v)) return v.length > 0;
          return v !== null && v !== undefined && v !== false;
        });
    }
  }

  listFlows(params?: Record<string, any>): Observable<any> {
    return this.api.get('process-flows', params);
  }

  loadFlowFromApi(id: string): Observable<any> {
    return this.api.get<any>(`process-flows/${id}`).pipe(
      tap((res: any) => {
        if (res?.data) {
          this.importJson(JSON.stringify(res.data));
        }
      })
    );
  }

  // ─── MBR mode: load/save via /api/mbr/:id/process-builder ───────────────

  loadMbrProcessBuilder(mbrId: number): Observable<any> {
    return this.api.get<any>(`mbr/${mbrId}/process-builder`).pipe(
      tap((res: any) => {
        this.mbrId     = mbrId;
        this.newMbrMode = false;
        this.mbrTitle  = res.title  || '';
        this.mbrStatus = res.status || '';
        this.mbrEffectiveFrom = res.effective_from ? String(res.effective_from).substring(0, 10) : '';
        this.mbrEffectiveTo = res.effective_to ? String(res.effective_to).substring(0, 10) : '';

        // Map MBR operations → ProcessFlow nodes
        let operations = Array.isArray(res.operations) ? res.operations : [];
        // Deduplicate operations by keeping only the latest one per operation_name + sequence_no
        operations = this.deduplicateMbrOperations(operations);
        const mappedNodes: ProcessNode[] = operations.length
          ? this.mapMbrOperationsToNodes(operations)
          : this.createDefaultMbrPhaseNodes();
        const nodes = this.ensureDefaultMbrPhaseNodes(mappedNodes);

        // Map MBR connections → ProcessFlow connections
        const savedConnections = Array.isArray(res.connections) ? res.connections : [];
        const mappedConnections: Connection[] = savedConnections.length
          ? this.mapMbrConnectionsToFlowConnections(savedConnections, nodes)
          : this.createSequentialConnections(nodes);
        const connections = savedConnections.length
          ? mappedConnections
          : this.ensureDefaultMbrPhaseConnections(nodes, mappedConnections);
        const layoutNodes = this.withReadableMbrSpacing(nodes, connections);

        const flow: ProcessFlow = {
          id:          `mbr-${mbrId}`,
          name:        res.title || `MBR ${mbrId}`,
          version:     String(res.version_no || 1),
          nodes:       layoutNodes,
          connections,
          createdAt:   new Date(),
          updatedAt:   new Date(),
        };

        this.undoStack = [];
        this.redoStack = [];
        this.rebuildCounters(layoutNodes);
        this.commitFlow(flow);
        this.updateUndoRedoState();
      })
    );
  }

  private deduplicateMbrOperations(operations: any[]): any[] {
    const seen = new Map<string, any>();
    for (const op of operations) {
      const key = `${op.operation_name}_${op.sequence_no}`;
      const existing = seen.get(key);
      // Keep the operation with the highest ID (most recent creation)
      if (!existing || op.id > existing.id) {
        seen.set(key, op);
      }
    }
    return Array.from(seen.values()).sort((a: any, b: any) => (a.sequence_no ?? 0) - (b.sequence_no ?? 0));
  }

  private mapMbrOperationsToNodes(operations: any[]): ProcessNode[] {
    const sorted = operations
      .slice()
      .sort((a: any, b: any) => (a.sequence_no ?? 0) - (b.sequence_no ?? 0));

    const needsLayout = sorted.length > 1 && sorted.every((op: any) =>
      (op.canvas_x === null || op.canvas_x === undefined || Number(op.canvas_x) === 0) &&
      (op.canvas_y === null || op.canvas_y === undefined || Number(op.canvas_y) === 0)
    );

    return sorted.map((op: any, index: number) => ({
      id:         `op-${op.id}`,
      type:       'process',
      label:      op.operation_name,
      position:   needsLayout
        ? this.defaultMbrPhasePosition(index)
        : { x: op.canvas_x ?? 520, y: op.canvas_y ?? (120 + index * 130) },
      size:       { width: op.width ?? 280, height: op.height ?? 86 },
      config:     { ...(op.config_json || {}), mbrOperationId: op.id, sequenceNo: op.sequence_no ?? index + 1 },
      configured: true,
    }));
  }

  private createDefaultMbrPhaseNodes(): ProcessNode[] {
    return this.defaultMbrPhases.map((phase, index) => ({
      id:       `OP-${index + 1}`,
      type:     'process',
      label:    phase.label,
      position: this.defaultMbrPhasePosition(index),
      size:     { width: 280, height: 86 },
      config:   {
        mbrOperationId: null,
        sequenceNo: index + 1,
        defaultPhase: true,
        stepCount: phase.stepCount,
      },
      configured: true,
    }));
  }

  private ensureDefaultMbrPhaseNodes(nodes: ProcessNode[]): ProcessNode[] {
    const defaultLabels = this.defaultMbrPhases.map(phase => phase.label.toLowerCase());
    const nodesByLabel = new Map(nodes.map(node => [node.label.trim().toLowerCase(), node]));
    const defaultNodes = this.defaultMbrPhases.map((phase, index) => {
      const existing = nodesByLabel.get(phase.label.toLowerCase());
      if (existing) {
        return {
          ...existing,
          config: {
            ...existing.config,
            sequenceNo: index + 1,
          },
        };
      }

      return {
        id:       `default-op-${phase.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        type:     'process' as NodeType,
        label:    phase.label,
        position: this.defaultMbrPhasePosition(index),
        size:     { width: 280, height: 86 },
        config:   {
          mbrOperationId: null,
          sequenceNo: index + 1,
          defaultPhase: true,
          stepCount: phase.stepCount,
        },
        configured: true,
      };
    });

    const extraNodes = nodes.filter(node => !defaultLabels.includes(node.label.trim().toLowerCase()));
    return [...defaultNodes, ...extraNodes];
  }

  private ensureDefaultMbrPhaseConnections(nodes: ProcessNode[], connections: Connection[]): Connection[] {
    const defaultNodes = this.defaultMbrPhases
      .map(phase => nodes.find(node => node.label.trim().toLowerCase() === phase.label.toLowerCase()))
      .filter((node): node is ProcessNode => !!node);

    const defaultNodeIds = new Set(defaultNodes.map(node => node.id));
    const defaultPairKeys = new Set(
      defaultNodes.slice(0, -1).map((node, index) => `${node.id}->${defaultNodes[index + 1].id}`)
    );

    const preservedConnections = connections.filter(connection => {
      const fromIsDefault = defaultNodeIds.has(connection.fromNodeId);
      const toIsDefault = defaultNodeIds.has(connection.toNodeId);
      if (!fromIsDefault || !toIsDefault) return true;
      return defaultPairKeys.has(`${connection.fromNodeId}->${connection.toNodeId}`);
    });

    const existingPairs = new Set(preservedConnections.map(connection => `${connection.fromNodeId}->${connection.toNodeId}`));
    const requiredConnections = defaultNodes.slice(0, -1)
      .map((node, index): Connection | null => {
        const nextNode = defaultNodes[index + 1];
        const key = `${node.id}->${nextNode.id}`;
        if (existingPairs.has(key)) return null;
        return {
          id:         `default-conn-${index + 1}`,
          fromNodeId: node.id,
          fromPort:   'bottom' as const,
          toNodeId:   nextNode.id,
          toPort:     'top' as const,
          label:      '',
        };
      })
      .filter((connection): connection is Connection => !!connection);

    return [...preservedConnections, ...requiredConnections];
  }

  private mapMbrConnectionsToFlowConnections(savedConnections: any[], nodes: ProcessNode[]): Connection[] {
    const nodeIds = new Set(nodes.map(node => node.id));
    const nodeIdByOperationId = new Map<string, string>();

    for (const node of nodes) {
      const operationId = node.config?.['mbrOperationId'];
      if (operationId !== null && operationId !== undefined) {
        nodeIdByOperationId.set(String(operationId), node.id);
      }
    }

    const resolveNodeId = (operationId: any, clientId: any): string | null => {
      if (operationId !== null && operationId !== undefined) {
        const nodeId = nodeIdByOperationId.get(String(operationId));
        if (nodeId) return nodeId;

        const operationNodeId = `op-${operationId}`;
        if (nodeIds.has(operationNodeId)) return operationNodeId;
      }

      if (clientId && nodeIds.has(String(clientId))) {
        return String(clientId);
      }

      return null;
    };

    const connections: Connection[] = [];
    const seenPairs = new Set<string>();

    for (const conn of savedConnections) {
      const fromNodeId = resolveNodeId(conn.source_id, conn.source_client_id);
      const toNodeId = resolveNodeId(conn.target_id, conn.target_client_id);
      if (!fromNodeId || !toNodeId || fromNodeId === toNodeId) continue;

      const pairKey = `${fromNodeId}->${toNodeId}`;
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);

      connections.push({
        id:         conn.id ? `conn-${conn.id}` : (conn.client_id || this.uid()),
        fromNodeId,
        fromPort:   'bottom',
        toNodeId,
        toPort:     'top',
        label:      conn.label || '',
      });
    }

    return connections;
  }

  private withReadableMbrSpacing(nodes: ProcessNode[], connections: Connection[]): ProcessNode[] {
    if (nodes.length < 2) return nodes;

    const tempFlow: ProcessFlow = {
      id: 'layout-preview',
      name: '',
      version: '',
      nodes,
      connections,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const orderedNodes = this.orderMbrOperationNodes(tempFlow);
    const nextPositionById = new Map<string, { x: number; y: number }>();
    let lastBottom = Number.NEGATIVE_INFINITY;
    const minGap = 90;

    for (const node of orderedNodes) {
      const minY = lastBottom === Number.NEGATIVE_INFINITY
        ? node.position.y
        : lastBottom + minGap;
      const nextY = node.position.y < minY ? minY : node.position.y;
      nextPositionById.set(node.id, { x: node.position.x, y: nextY });
      lastBottom = nextY + (node.size.height ?? 86);
    }

    return nodes.map(node => {
      const position = nextPositionById.get(node.id);
      if (!position || (position.x === node.position.x && position.y === node.position.y)) return node;
      return { ...node, position };
    });
  }

  private defaultMbrPhasePosition(index: number): { x: number; y: number } {
    return { x: 520, y: 120 + index * 180 };
  }

  private createSequentialConnections(nodes: ProcessNode[]): Connection[] {
    return nodes.slice(0, -1).map((node, index) => ({
      id:         `default-conn-${index + 1}`,
      fromNodeId: node.id,
      fromPort:   'bottom',
      toNodeId:   nodes[index + 1].id,
      toPort:     'top',
      label:      '',
    }));
  }

  saveMbrProcessBuilder(): Observable<any> {
    if (!this.mbrId && !this.newMbrMode) return of({ message: 'No MBR loaded' });

    const flow = this.getFlow();
    const orderedNodes = this.orderMbrOperationNodes(flow);
    const bmrOverview = orderedNodes.find(node => this.isBmrOverviewNode(node));
    const bmrOverviewConfig = bmrOverview?.config ?? {};
    const recipeId = bmrOverviewConfig['recipeId'] || null;
    const productId = bmrOverviewConfig['productId'] || bmrOverviewConfig['recipeProductId'] || null;

    const operations = orderedNodes.map((n, idx) => ({
      client_id:       n.id,
      id:             n.config['mbrOperationId'] || null,
      operation_name: n.label,
      canvas_x:       n.position.x,
      canvas_y:       n.position.y,
      width:          n.size.width,
      height:         n.size.height,
      sequence_no:    idx + 1,
      config_json:    n.config,
    }));

    const connections = flow.connections.map((c, idx) => {
      const sourceNode = flow.nodes.find(n => n.id === c.fromNodeId);
      const targetNode = flow.nodes.find(n => n.id === c.toNodeId);
      const srcId = sourceNode?.config?.['mbrOperationId'] || null;
      const tgtId = targetNode?.config?.['mbrOperationId'] || null;
      return {
        client_id:        c.id,
        source_client_id: c.fromNodeId,
        target_client_id: c.toNodeId,
        source_type:     'operation',
        source_id:       srcId,
        target_type:     'operation',
        target_id:       tgtId,
        connection_type: 'sequential',
        label:           c.label || null,
        sequence_no:     idx + 1,
      };
    });

    const payload = {
      title: this.mbrTitle,
      effective_from: this.mbrEffectiveFrom || null,
      effective_to: this.mbrEffectiveTo || null,
      recipe_id: recipeId,
      product_id: productId,
      operations,
      connections,
    };

    if (!this.mbrId) {
      return this.api.post<any>('mbr', {
        title: this.mbrTitle,
        effective_from: this.mbrEffectiveFrom || null,
        effective_to: this.mbrEffectiveTo || null,
        recipe_id: recipeId,
        product_id: productId,
      }).pipe(
        switchMap((res: any) => {
          const createdId = res?.id ?? res?.data?.id;
          if (!createdId) throw new Error('MBR created without an id');
          this.mbrId = Number(createdId);
          this.newMbrMode = false;
          return this.api.put<any>(`mbr/${this.mbrId}/process-builder`, payload);
        }),
        tap((res: any) => {
          if (res?.operations && Array.isArray(res.operations)) {
            this.updateNodeMbrOperationIds(res.operations);
          }
        })
      );
    }

    return this.api.put<any>(`mbr/${this.mbrId}/process-builder`, payload).pipe(
      tap((res: any) => {
        if (res?.operations && Array.isArray(res.operations)) {
          this.updateNodeMbrOperationIds(res.operations);
        }
      })
    );
  }

  private updateNodeMbrOperationIds(savedOperations: any[]): void {
    const clientIdToDbId = new Map<string, number>();
    for (const op of savedOperations) {
      if (op.client_id && op.id) {
        clientIdToDbId.set(op.client_id, op.id);
      }
    }

    const flow = this.getFlow();
    const nodes = flow.nodes.map(n => {
      const dbId = clientIdToDbId.get(n.id);
      if (dbId && n.config?.['mbrOperationId'] !== dbId) {
        return {
          ...n,
          config: { ...n.config, mbrOperationId: dbId },
        };
      }
      return n;
    });

    if (nodes.some((n, i) => n !== flow.nodes[i])) {
      this.commitFlow({ ...flow, nodes, updatedAt: new Date() });
    }
  }

  saveToApi(): Observable<any> {
    if (this.isMbrBuilderMode()) {
      return this.saveMbrProcessBuilder();
    }

    const flow = this.getFlow();
    const payload = {
      name:        flow.name,
      version:     flow.version,
      nodes:       flow.nodes,
      connections: flow.connections,
      status:      'Draft',
    };

    if ((flow as any)._apiId) {
      return this.api.put<any>(`process-flows/${(flow as any)._apiId}`, payload);
    }
    return this.api.post<any>('process-flows', payload).pipe(
      tap((res: any) => {
        if (res?.data?.id) {
          (this.flow$.getValue() as any)._apiId = res.data.id;
        }
      })
    );
  }

  deleteFromApi(id: string): Observable<any> {
    return this.api.delete<any>(`process-flows/${id}`);
  }

  isMbrBuilderMode(): boolean {
    return !!this.mbrId || this.newMbrMode;
  }
}
