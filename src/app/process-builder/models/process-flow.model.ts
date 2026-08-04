import { NodeType } from './node-type.enum';

export type PortSide = 'top' | 'bottom' | 'left' | 'right';

export interface ProcessNode {
  id: string;
  type: NodeType;
  label: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  config: Record<string, any>;
  configured: boolean;
  assignedRole?: { id: number | string; name: string };
  parentId?: string;
  laneId?: string;
}

export interface Connection {
  id: string;
  fromNodeId: string;
  fromPort: PortSide;
  toNodeId: string;
  toPort: PortSide;
  label?: string;
  conditionValue?: string;
}

export interface ProcessFlow {
  id: string;
  name: string;
  version: string;
  nodes: ProcessNode[];
  connections: Connection[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DraftConnection {
  fromNodeId: string;
  fromPort: PortSide;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  nodeId?: string;
  rule: string;
  message: string;
}
