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

export default router;
