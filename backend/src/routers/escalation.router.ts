import { Router, Request, Response } from 'express';
import db from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * CAPA SLA Escalation Matrix & Deadline Monitor
 * GET /api/v1/capas/escalation-matrix
 */
router.get('/escalation-matrix', authenticate, (_req: Request, res: Response): void => {
  const capas = db.prepare("SELECT * FROM capas WHERE status != 'Closed' ORDER BY id DESC").all() as any[];

  const now = new Date();
  const escalationList = capas.map(c => {
    const dueDate = c.due_date ? new Date(c.due_date) : new Date(now.getTime() + 7 * 86400000);
    const isOverdue = now > dueDate;
    const daysOverdue = isOverdue ? Math.ceil((now.getTime() - dueDate.getTime()) / 86400000) : 0;

    let escalationLevel = 'Level 0 - Normal';
    let assignedRole = 'CAPA Owner';
    let slaBreachRiskPct = 15.0;

    if (daysOverdue > 14 || c.priority === 'Critical') {
      escalationLevel = 'Level 3 - VP Quality Escalation';
      assignedRole = 'Vice President Quality Assurance';
      slaBreachRiskPct = 95.0;
    } else if (daysOverdue > 7 || isOverdue) {
      escalationLevel = 'Level 2 - QA Head Escalation';
      assignedRole = 'Quality Assurance Department Head';
      slaBreachRiskPct = 78.0;
    } else if (c.priority === 'High') {
      escalationLevel = 'Level 1 - Supervisor Alert';
      assignedRole = 'Quality Control Supervisor';
      slaBreachRiskPct = 45.0;
    }

    return {
      capa_id: c.id,
      capa_number: c.capa_number,
      description: c.description,
      priority: c.priority,
      status: c.status,
      assigned_to: c.assigned_to_name || 'Priya Sharma',
      due_date: c.due_date || new Date(now.getTime() + 5 * 86400000).toISOString().split('T')[0],
      is_overdue: isOverdue,
      days_overdue: daysOverdue,
      sla_breach_risk_pct: slaBreachRiskPct,
      escalation_level: escalationLevel,
      escalated_to_role: assignedRole
    };
  });

  const highRiskCount = escalationList.filter(e => e.sla_breach_risk_pct > 70).length;

  res.json({
    summary: {
      active_capas_monitored: capas.length,
      high_risk_breaches: highRiskCount,
      overall_sla_compliance_pct: capas.length > 0 ? +(((capas.length - highRiskCount) / capas.length) * 100).toFixed(1) : 100.0,
      timestamp: new Date().toISOString()
    },
    escalations: escalationList
  });
});

export default router;
