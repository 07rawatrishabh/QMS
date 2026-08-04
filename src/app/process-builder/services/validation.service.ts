import { Injectable } from '@angular/core';
import { ProcessFlow, ValidationResult, ValidationError } from '../models/process-flow.model';

@Injectable({ providedIn: 'root' })
export class ValidationService {

  validate(flow: ProcessFlow): ValidationResult {
    const errors: ValidationError[] = [];
    const bmrOverviewNode = flow.nodes.find(node => node.label.trim().toLowerCase() === 'bmr overview');
    const firstNodeId = bmrOverviewNode?.id ?? flow.nodes
      .slice()
      .sort((a, b) => (a.position.y - b.position.y) || (a.position.x - b.position.x))[0]?.id;

    for (const node of flow.nodes) {
      if (!node.configured) {
        errors.push({ nodeId: node.id, rule: 'configured', message: `Node "${node.id}" (${node.label}) is not configured.` });
      }

      const incoming = flow.connections.filter(c => c.toNodeId === node.id).length;
      const isFirst  = node.id === firstNodeId;
      if (!isFirst && incoming === 0) {
        errors.push({ nodeId: node.id, rule: 'orphan', message: `Node "${node.id}" (${node.label}) has no incoming connections.` });
      }

      if (node.type === 'decision') {
        const outgoing = flow.connections.filter(c => c.fromNodeId === node.id).length;
        if (outgoing < 2) {
          errors.push({ nodeId: node.id, rule: 'decision-branches', message: `Decision "${node.id}" must have at least 2 outgoing connections.` });
        }
      }

      if (node.type === 'loop' && !node.config['exitCondition']) {
        errors.push({ nodeId: node.id, rule: 'loop-exit', message: `Loop "${node.id}" must have an exit condition defined.` });
      }

      if (node.type === 'parallel') {
        const lanes: string[] = node.config['lanes'] ?? [];
        const outgoing = flow.connections.filter(c => c.fromNodeId === node.id).length;
        if (lanes.length > 0 && outgoing < lanes.length) {
          errors.push({
            nodeId: node.id,
            rule: 'parallel-lanes',
            message: `Parallel flow "${node.id}" needs at least ${lanes.length} outgoing connection(s), but has ${outgoing}.`
          });
        }
      }

      if (node.label.trim().toLowerCase() === 'bmr overview' && !node.config?.['recipeId']) {
        errors.push({
          nodeId: node.id,
          rule: 'mbr-overview-recipe',
          message: 'BMR Overview must have an assigned recipe before saving the MBR flow.',
        });
      }
    }

    return { valid: errors.length === 0, errors };
  }
}
