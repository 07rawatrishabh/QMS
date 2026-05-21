import { Injectable } from '@angular/core';

/**
 * Workflow Validation Service
 * Enforces workflow rules on the UI side to prevent invalid state transitions
 */
@Injectable({
  providedIn: 'root',
})
export class WorkflowValidationService {
  // Deviation workflow phases
  private deviationPhases = ['Identification', 'Classification', 'Investigation', 'Impact Assessment', 'CAPA & Acceptance', 'Resolution', 'QA Review', 'Approved'];

  // CAPA workflow phases
  private capaPhases = ['Determination', 'Assessment', 'Accepted', 'Implementation', 'Approved'];

  // Change workflow phases
  private changePhases = ['Proposal', 'Assessment', 'Accepted', 'Implementation', 'Approved'];

  // Complaint workflow statuses
  private complaintStatuses = ['Received', 'Investigating', 'Resolved', 'Closed'];

  // OOS/OOT workflow statuses
  private oosOotStatuses = ['Received', 'Under Review', 'Approved', 'Closed'];

  // Training workflow statuses
  private trainingStatuses = ['Scheduled', 'Completed'];

  /**
   * Check if transition from currentStatus to newStatus is allowed
   * @param entityType Type of entity (deviation, capa, change, complaint, oos_oot, training)
   * @param currentStatus Current status of the entity
   * @param newStatus Status to transition to
   * @returns true if transition is allowed, false otherwise
   */
  canTransitionTo(entityType: string, currentStatus: string, newStatus: string): boolean {
    const phaseMap = {
      deviation: this.deviationPhases,
      capa: this.capaPhases,
      change: this.changePhases,
      complaint: this.complaintStatuses,
      oos_oot: this.oosOotStatuses,
      training: this.trainingStatuses,
    };

    const phases = phaseMap[entityType as keyof typeof phaseMap];
    if (!phases) return false;

    const currentIndex = phases.indexOf(currentStatus);
    const newIndex = phases.indexOf(newStatus);

    if (currentIndex === -1 || newIndex === -1) return false;

    // Only allow forward movement in workflow (no going backwards)
    return newIndex === currentIndex + 1;
  }

  /**
   * Get the next allowed status for an entity
   * @param entityType Type of entity
   * @param currentStatus Current status
   * @returns Next allowed status, or null if at end
   */
  getNextStatus(entityType: string, currentStatus: string): string | null {
    const phaseMap = {
      deviation: this.deviationPhases,
      capa: this.capaPhases,
      change: this.changePhases,
      complaint: this.complaintStatuses,
      oos_oot: this.oosOotStatuses,
      training: this.trainingStatuses,
    };

    const phases = phaseMap[entityType as keyof typeof phaseMap];
    if (!phases) return null;

    const currentIndex = phases.indexOf(currentStatus);
    if (currentIndex === -1 || currentIndex === phases.length - 1) return null;

    return phases[currentIndex + 1];
  }

  /**
   * Get required fields for a specific phase
   * @param entityType Type of entity
   * @param phase Phase/Status
   * @returns Array of required field names
   */
  getRequiredFieldsForPhase(entityType: string, phase: string): string[] {
    const fieldMap: Record<string, Record<string, string[]>> = {
      deviation: {
        'Identification': ['title', 'identification', 'deviation_type'],
        'Classification': ['severity'],
        'Investigation': ['root_cause_category', 'investigation_owner'],
        'Impact Assessment': ['batch_disposition'],
        'CAPA & Acceptance': ['capa_required'],
        'Resolution': ['resolution'],
        'QA Review': [],
        'Approved': [],
      },
      capa: {
        'Determination': ['title', 'corrective_action', 'preventive_action'],
        'Assessment': ['assessment'],
        'Accepted': [],
        'Implementation': ['implementation'],
        'Approved': ['effectiveness_check'],
      },
      change: {
        'Proposal': ['title', 'proposal'],
        'Assessment': ['assessment'],
        'Accepted': [],
        'Implementation': ['implementation'],
        'Approved': [],
      },
      complaint: {
        'Received': ['title', 'description'],
        'Investigating': [],
        'Resolved': ['resolution'],
        'Closed': [],
      },
      training: {
        'Scheduled': ['name', 'date'],
        'Completed': [],
      },
    };

    return fieldMap[entityType]?.[phase] || [];
  }

  /**
   * Get enabled actions for a specific status
   * @param entityType Type of entity
   * @param status Current status
   * @returns Array of allowed action names
   */
  getEnabledActionsForStatus(entityType: string, status: string): string[] {
    const actionMap: Record<string, Record<string, string[]>> = {
      deviation: {
        'Identification': ['classify'],
        'Classification': ['evaluate'],
        'Investigation': ['assess-impact'],
        'Impact Assessment': ['accept'],
        'CAPA & Acceptance': ['resolve'],
        'Resolution': ['qa-review'],
        'QA Review': ['approve', 'reject'],
        'Approved': [],
      },
      capa: {
        'Determination': ['assess'],
        'Assessment': ['accept'],
        'Accepted': ['implement'],
        'Implementation': ['approve'],
        'Approved': [],
      },
      change: {
        'Proposal': ['assess'],
        'Assessment': ['accept'],
        'Accepted': ['implement'],
        'Implementation': ['approve'],
        'Approved': [],
      },
      complaint: {
        'Received': ['resolve'],
        'Investigating': ['resolve'],
        'Resolved': ['close'],
        'Closed': [],
      },
      training: {
        'Scheduled': ['complete'],
        'Completed': [],
      },
    };

    return actionMap[entityType]?.[status] || [];
  }

  /**
   * Check if an action is enabled for current status
   * @param entityType Type of entity
   * @param status Current status
   * @param action Action to check
   * @returns true if action is enabled
   */
  isActionEnabled(entityType: string, status: string, action: string): boolean {
    return this.getEnabledActionsForStatus(entityType, status).includes(action);
  }

  /**
   * Validate if entity has all required fields for transition
   * @param entityType Type of entity
   * @param targetPhase Target phase to transition to
   * @param entity Entity object to validate
   * @returns true if all required fields are present and not null/empty
   */
  hasRequiredFieldsForPhase(entityType: string, targetPhase: string, entity: any): boolean {
    const requiredFields = this.getRequiredFieldsForPhase(entityType, targetPhase);
    return requiredFields.every((field) => {
      const value = entity[field];
      return value !== null && value !== undefined && value !== '';
    });
  }

  /**
   * Check workflow rules for specific conditions
   * @param entityType Type of entity
   * @param entity Entity object
   * @returns Object with validation results and error messages
   */
  validateWorkflowRules(entityType: string, entity: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (entityType === 'deviation') {
      // Deviation-specific rules
      if (entity.status === 'CAPA & Acceptance' && entity.capa_required && !entity.capa_id) {
        errors.push('CAPA is required but no CAPA record is linked');
      }
      if (entity.status === 'QA Review' && !entity.qa_review_comments) {
        errors.push('QA review comments are required');
      }
    }

    if (entityType === 'capa') {
      // CAPA-specific rules
      if (entity.status === 'Approved' && !entity.effectiveness_check) {
        errors.push('Effectiveness check is required before approval');
      }
    }

    if (entityType === 'change') {
      // Change-specific rules
      if (entity.status === 'Approved' && entity.training_required && !entity.training_id) {
        errors.push('Training is required but no Training record is linked');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
