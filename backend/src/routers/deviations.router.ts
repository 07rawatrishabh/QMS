import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// LIST with filters
router.get('/', authenticate, (req: Request, res: Response): void => {
  const page = Math.max(1, parseInt(req.query['page'] as string) || 1);
  const limit = Math.min(100, parseInt(req.query['limit'] as string) || 10);
  const search = req.query['search'] as string;
  const status = req.query['status'] as string;
  const severity = req.query['severity'] as string;
  const organizationId = req.query['organization_id'] as string;

  let where = '1=1';
  const params: unknown[] = [];
  if (search) { where += ` AND (d.title LIKE ? OR d.deviation_number LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  if (status) { where += ` AND d.status = ?`; params.push(status); }
  if (severity) { where += ` AND d.severity = ?`; params.push(severity); }
  if (organizationId) { where += ` AND d.organization_id = ?`; params.push(organizationId); }

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM deviations d WHERE ${where}`).get(...params) as any).cnt;
  const offset = (page - 1) * limit;
  const items = db.prepare(`SELECT d.* FROM deviations d WHERE ${where} ORDER BY d.id DESC LIMIT ? OFFSET ?`).all(...params, limit, offset);
  res.json({ total, items, page, totalPages: Math.ceil(total / limit) });
});

router.get('/:id', authenticate, (req: Request, res: Response): void => {
  const item = db.prepare(`SELECT * FROM deviations WHERE id = ?`).get(req.params['id']);
  if (!item) { res.status(404).json({ error: 'Deviation not found' }); return; }
  res.json(item);
});

router.post('/', authenticate, (req: Request, res: Response): void => {
  const body = req.body as any;
  const num = body.deviation_number || `DEV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
  const result = db.prepare(`
    INSERT INTO deviations (organization_id, site_id, deviation_number, title, description, severity, status, reported_by_id, reported_by_name, assigned_to_id, assigned_to_name, due_date, root_cause, impact)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(body.organization_id, body.site_id ?? null, num, body.title, body.description ?? null, body.severity ?? 'Medium', body.status ?? 'Open', body.reported_by_id ?? req.user?.id ?? null, body.reported_by_name ?? null, body.assigned_to_id ?? null, body.assigned_to_name ?? null, body.due_date ?? null, body.root_cause ?? null, body.impact ?? null);
  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'CREATE', 'Deviations', result.lastInsertRowid);
  res.status(201).json(db.prepare(`SELECT * FROM deviations WHERE id = ?`).get(result.lastInsertRowid));
});

router.put('/:id', authenticate, (req: Request, res: Response): void => {
  if (!db.prepare(`SELECT id FROM deviations WHERE id = ?`).get(req.params['id'])) { res.status(404).json({ error: 'Deviation not found' }); return; }
  const b = req.body as any;
  db.prepare(`UPDATE deviations SET title=COALESCE(?,title), description=COALESCE(?,description), severity=COALESCE(?,severity), status=COALESCE(?,status), assigned_to_id=COALESCE(?,assigned_to_id), assigned_to_name=COALESCE(?,assigned_to_name), due_date=COALESCE(?,due_date), root_cause=COALESCE(?,root_cause), impact=COALESCE(?,impact), updated_at=datetime('now') WHERE id=?`).run(b.title??null, b.description??null, b.severity??null, b.status??null, b.assigned_to_id??null, b.assigned_to_name??null, b.due_date??null, b.root_cause??null, b.impact??null, req.params['id']);
  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'UPDATE', 'Deviations', req.params['id'], b);
  res.json(db.prepare(`SELECT * FROM deviations WHERE id = ?`).get(req.params['id']));
});

// PATCH /status
router.patch('/:id/status', authenticate, (req: Request, res: Response): void => {
  const { status } = req.body as { status: string };
  if (!db.prepare(`SELECT id FROM deviations WHERE id = ?`).get(req.params['id'])) { res.status(404).json({ error: 'Deviation not found' }); return; }
  const closedDate = status === 'Closed' ? `datetime('now')` : null;
  db.prepare(`UPDATE deviations SET status = ?, closed_date = ${closedDate ? "datetime('now')" : 'closed_date'}, updated_at = datetime('now') WHERE id = ?`).run(status, req.params['id']);
  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'STATUS_CHANGE', 'Deviations', req.params['id'], { status });
  res.json(db.prepare(`SELECT * FROM deviations WHERE id = ?`).get(req.params['id']));
});

// PATCH /assign
router.patch('/:id/assign', authenticate, (req: Request, res: Response): void => {
  const { user_id, user_name } = req.body as any;
  if (!db.prepare(`SELECT id FROM deviations WHERE id = ?`).get(req.params['id'])) { res.status(404).json({ error: 'Deviation not found' }); return; }
  db.prepare(`UPDATE deviations SET assigned_to_id = ?, assigned_to_name = COALESCE(?, assigned_to_name), updated_at = datetime('now') WHERE id = ?`).run(user_id, user_name ?? null, req.params['id']);
  res.json(db.prepare(`SELECT * FROM deviations WHERE id = ?`).get(req.params['id']));
});

router.delete('/:id', authenticate, (req: Request, res: Response): void => {
  if (!db.prepare(`SELECT id FROM deviations WHERE id = ?`).get(req.params['id'])) { res.status(404).json({ error: 'Deviation not found' }); return; }
  db.prepare(`DELETE FROM deviations WHERE id = ?`).run(req.params['id']);
  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'DELETE', 'Deviations', req.params['id']);
  res.json({ deleted: true });
});

export default router;
