import { Router, Request, Response } from 'express';
import db from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// Dashboard Summary API
router.get('/stats', authenticate, (_req: Request, res: Response): void => {
  const openDeviations = (db.prepare(`SELECT COUNT(*) as count FROM deviations WHERE status != 'Closed'`).get() as any).count;
  const openCapas = (db.prepare(`SELECT COUNT(*) as count FROM capas WHERE status != 'Closed'`).get() as any).count;
  const activeSops = (db.prepare(`SELECT COUNT(*) as count FROM sops WHERE status = 'Approved'`).get() as any).count;
  const plannedAudits = (db.prepare(`SELECT COUNT(*) as count FROM audits WHERE status IN ('Planned', 'In Progress')`).get() as any).count;
  const openComplaints = (db.prepare(`SELECT COUNT(*) as count FROM complaints WHERE status != 'Closed'`).get() as any).count;
  const activeRisks = (db.prepare(`SELECT COUNT(*) as count FROM risks WHERE status = 'Open'`).get() as any).count;
  const activeTrainings = (db.prepare(`SELECT COUNT(*) as count FROM trainings WHERE status = 'Planned'`).get() as any).count;
  const totalUsers = (db.prepare(`SELECT COUNT(*) as count FROM users WHERE status = 'Active'`).get() as any).count;

  // Recent deviations
  const recentDeviations = db.prepare(`SELECT id, deviation_number, title, severity, status, created_at FROM deviations ORDER BY id DESC LIMIT 5`).all();

  // Recent CAPAs
  const recentCapas = db.prepare(`SELECT id, capa_number, description, priority, status, due_date FROM capas ORDER BY id DESC LIMIT 5`).all();

  res.json({
    metrics: {
      openDeviations,
      openCapas,
      activeSops,
      plannedAudits,
      openComplaints,
      activeRisks,
      activeTrainings,
      totalUsers,
    },
    recentDeviations,
    recentCapas,
  });
});

/**
 * Multi-Site Global Plant Health Scorecard
 * GET /api/v1/dashboard/global-plant-health
 */
router.get('/global-plant-health', authenticate, (_req: Request, res: Response): void => {
  const sites = [
    {
      site_id: 1,
      site_name: 'Pune Manufacturing Plant',
      location: 'Pune, Maharashtra',
      compliance_score: 97.2,
      open_deviations: 3,
      open_capas: 2,
      oee_efficiency_pct: 88.5,
      audit_readiness_status: 'AUDIT_READY',
      last_audit_date: '2026-03-15'
    },
    {
      site_id: 2,
      site_name: 'Mumbai Packaging Unit',
      location: 'Mumbai, Maharashtra',
      compliance_score: 94.8,
      open_deviations: 1,
      open_capas: 1,
      oee_efficiency_pct: 91.2,
      audit_readiness_status: 'AUDIT_READY',
      last_audit_date: '2026-02-28'
    },
    {
      site_id: 3,
      site_name: 'Hyderabad R&D Centre',
      location: 'Hyderabad, Telangana',
      compliance_score: 98.6,
      open_deviations: 0,
      open_capas: 0,
      oee_efficiency_pct: 94.0,
      audit_readiness_status: 'EXCELLENT',
      last_audit_date: '2026-04-10'
    }
  ];

  res.json({
    global_health: {
      total_sites: sites.length,
      average_compliance_score: 96.8,
      global_audit_readiness: 'FDA / EMA AUDIT READY',
      updated_at: new Date().toISOString(),
      sites
    }
  });
});

export default router;
