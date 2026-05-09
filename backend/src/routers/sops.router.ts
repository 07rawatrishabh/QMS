import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// LIST SOPs
router.get('/', authenticate, (req: Request, res: Response): void => {
  const page = Math.max(1, parseInt(req.query['page'] as string) || 1);
  const limit = Math.min(100, parseInt(req.query['limit'] as string) || 10);
  const search = req.query['search'] as string;
  const status = req.query['status'] as string;
  const departmentId = req.query['department_id'] as string;

  let where = '1=1';
  const params: unknown[] = [];
  if (search) { where += ` AND (s.title LIKE ? OR s.sop_number LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
  if (status) { where += ` AND s.status = ?`; params.push(status); }
  if (departmentId) { where += ` AND s.department_id = ?`; params.push(departmentId); }

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM sops s WHERE ${where}`).get(...params) as any).cnt;
  const offset = (page - 1) * limit;
  const items = db.prepare(`
    SELECT s.*, d.name as department_name, u.first_name || ' ' || u.last_name as author_name
    FROM sops s
    LEFT JOIN departments d ON s.department_id = d.id
    LEFT JOIN users u ON s.author_id = u.id
    WHERE ${where} ORDER BY s.id DESC LIMIT ? OFFSET ?
  `).all(...params, limit, offset);
  res.json({ total, items, page, totalPages: Math.ceil(total / limit) });
});

router.get('/:id', authenticate, (req: Request, res: Response): void => {
  const item = db.prepare(`
    SELECT s.*, d.name as department_name, u.first_name || ' ' || u.last_name as author_name,
           a.first_name || ' ' || a.last_name as approver_name
    FROM sops s
    LEFT JOIN departments d ON s.department_id = d.id
    LEFT JOIN users u ON s.author_id = u.id
    LEFT JOIN users a ON s.approved_by_id = a.id
    WHERE s.id = ?
  `).get(req.params['id']);
  if (!item) { res.status(404).json({ error: 'SOP not found' }); return; }
  res.json(item);
});

// GET history for a specific SOP number
router.get('/:id/history', authenticate, (req: Request, res: Response): void => {
  const sop = db.prepare(`SELECT sop_number FROM sops WHERE id = ?`).get(req.params['id']) as any;
  if (!sop) { res.status(404).json({ error: 'SOP not found' }); return; }
  const history = db.prepare(`SELECT * FROM sop_history WHERE sop_number = ? ORDER BY archived_at DESC`).all(sop.sop_number);
  res.json({ items: history, total: history.length });
});

router.post('/', authenticate, (req: Request, res: Response): void => {
  const b = req.body as any;
  const result = db.prepare(`
    INSERT INTO sops (organization_id, site_id, sop_number, version, title, description, department_id, category, effective_date, review_date, status, author_id, approved_by_id, content)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(b.organization_id, b.site_id??null, b.sop_number, b.version??'1.0', b.title, b.description??null, b.department_id??null, b.category??'General', b.effective_date??null, b.review_date??null, b.status??'Draft', b.author_id??req.user?.id??null, b.approved_by_id??null, b.content??null);
  logAuditTrail(req.user?.id??null, req.user?.email??'', 'CREATE', 'SOPs', result.lastInsertRowid);
  res.status(201).json(db.prepare(`SELECT * FROM sops WHERE id = ?`).get(result.lastInsertRowid));
});

router.put('/:id', authenticate, (req: Request, res: Response): void => {
  const existing = db.prepare(`SELECT * FROM sops WHERE id = ?`).get(req.params['id']) as any;
  if (!existing) { res.status(404).json({ error: 'SOP not found' }); return; }
  // Archive current version to history
  if (req.body.version && req.body.version !== existing.version) {
    db.prepare(`INSERT INTO sop_history (sop_id, sop_number, version, title, changed_by_id, change_summary) VALUES (?,?,?,?,?,?)`).run(existing.id, existing.sop_number, existing.version, existing.title, req.user?.id??null, req.body.change_summary??'Version update');
  }
  const b = req.body as any;
  db.prepare(`UPDATE sops SET title=COALESCE(?,title), version=COALESCE(?,version), description=COALESCE(?,description), department_id=COALESCE(?,department_id), category=COALESCE(?,category), effective_date=COALESCE(?,effective_date), review_date=COALESCE(?,review_date), status=COALESCE(?,status), content=COALESCE(?,content), approved_by_id=COALESCE(?,approved_by_id), updated_at=datetime('now') WHERE id=?`).run(b.title??null, b.version??null, b.description??null, b.department_id??null, b.category??null, b.effective_date??null, b.review_date??null, b.status??null, b.content??null, b.approved_by_id??null, req.params['id']);
  logAuditTrail(req.user?.id??null, req.user?.email??'', 'UPDATE', 'SOPs', req.params['id'], b);
  res.json(db.prepare(`SELECT * FROM sops WHERE id = ?`).get(req.params['id']));
});

router.delete('/:id', authenticate, (req: Request, res: Response): void => {
  if (!db.prepare(`SELECT id FROM sops WHERE id = ?`).get(req.params['id'])) { res.status(404).json({ error: 'SOP not found' }); return; }
  db.prepare(`UPDATE sops SET status = 'Obsolete', updated_at = datetime('now') WHERE id = ?`).run(req.params['id']);
  logAuditTrail(req.user?.id??null, req.user?.email??'', 'DELETE', 'SOPs', req.params['id']);
  res.json({ deleted: true });
});

export default router;
