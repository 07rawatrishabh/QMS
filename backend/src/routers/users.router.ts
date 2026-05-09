import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// ── LIST ──────────────────────────────────────────────────────────────────────
router.get('/', authenticate, (req: Request, res: Response): void => {
  const page = parseInt(req.query['page'] as string) || 1;
  const limit = parseInt(req.query['limit'] as string) || 20;
  const search = req.query['search'] as string;
  const status = req.query['status'] as string;

  let where = '1=1';
  const params: unknown[] = [];

  if (search) { where += ` AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.email LIKE ?)`; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  if (status) { where += ` AND u.status = ?`; params.push(status); }

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM users u WHERE ${where}`).get(...params) as any).cnt;
  const offset = (page - 1) * limit;
  const items = db.prepare(`
    SELECT u.id, u.email, u.first_name, u.last_name, u.roles, u.employee_id,
           u.organization_id, u.site_id, u.department_id, u.status, u.last_login, u.created_at,
           o.name as organization_name, r.name as role_name
    FROM users u
    LEFT JOIN organizations o ON u.organization_id = o.id
    LEFT JOIN roles r ON u.role_id = r.id
    WHERE ${where}
    ORDER BY u.id DESC LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  res.json({ total, items, page, totalPages: Math.ceil(total / limit) });
});

// ── GET ONE ──────────────────────────────────────────────────────────────────
router.get('/:id', authenticate, (req: Request, res: Response): void => {
  const user = db.prepare(`
    SELECT u.*, o.name as organization_name, s.name as site_name, d.name as department_name, r.name as role_name
    FROM users u
    LEFT JOIN organizations o ON u.organization_id = o.id
    LEFT JOIN sites s ON u.site_id = s.id
    LEFT JOIN departments d ON u.department_id = d.id
    LEFT JOIN roles r ON u.role_id = r.id
    WHERE u.id = ?
  `).get(req.params['id']) as any;

  if (!user) { res.status(404).json({ error: 'User not found' }); return; }
  const { password_hash, ...safeUser } = user;
  res.json(safeUser);
});

// ── CREATE ────────────────────────────────────────────────────────────────────
router.post('/', authenticate, (req: Request, res: Response): void => {
  const { email, password, first_name, last_name, role_id, roles, organization_id, site_id, department_id, employee_id, phone } = req.body;
  if (!email || !first_name || !last_name) { res.status(422).json({ error: 'email, first_name, last_name are required' }); return; }

  const exists = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
  if (exists) { res.status(409).json({ error: 'Email already registered' }); return; }

  const hash = password ? (require('bcryptjs') as any).hashSync(password, 10) : (require('bcryptjs') as any).hashSync('Password@123', 10);
  const rolesJson = JSON.stringify(roles ?? []);

  const result = db.prepare(`
    INSERT INTO users (email, password_hash, first_name, last_name, role_id, roles, organization_id, site_id, department_id, employee_id, phone)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(email, hash, first_name, last_name, role_id ?? null, rolesJson, organization_id ?? null, site_id ?? null, department_id ?? null, employee_id ?? null, phone ?? null);

  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'CREATE', 'Users', result.lastInsertRowid);
  const created = db.prepare(`SELECT id, email, first_name, last_name, roles, employee_id, status FROM users WHERE id = ?`).get(result.lastInsertRowid);
  res.status(201).json(created);
});

// ── UPDATE ────────────────────────────────────────────────────────────────────
router.put('/:id', authenticate, (req: Request, res: Response): void => {
  const user = db.prepare(`SELECT id FROM users WHERE id = ?`).get(req.params['id']);
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  const { first_name, last_name, role_id, roles, organization_id, site_id, department_id, employee_id, phone, status } = req.body;
  const rolesJson = roles ? JSON.stringify(roles) : undefined;

  db.prepare(`
    UPDATE users SET
      first_name = COALESCE(?, first_name),
      last_name = COALESCE(?, last_name),
      role_id = COALESCE(?, role_id),
      roles = COALESCE(?, roles),
      organization_id = COALESCE(?, organization_id),
      site_id = COALESCE(?, site_id),
      department_id = COALESCE(?, department_id),
      employee_id = COALESCE(?, employee_id),
      phone = COALESCE(?, phone),
      status = COALESCE(?, status),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(first_name ?? null, last_name ?? null, role_id ?? null, rolesJson ?? null, organization_id ?? null, site_id ?? null, department_id ?? null, employee_id ?? null, phone ?? null, status ?? null, req.params['id']);

  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'UPDATE', 'Users', req.params['id']);
  const updated = db.prepare(`SELECT id, email, first_name, last_name, roles, employee_id, status FROM users WHERE id = ?`).get(req.params['id']);
  res.json(updated);
});

// ── DELETE ────────────────────────────────────────────────────────────────────
router.delete('/:id', authenticate, (req: Request, res: Response): void => {
  const user = db.prepare(`SELECT id FROM users WHERE id = ?`).get(req.params['id']);
  if (!user) { res.status(404).json({ error: 'User not found' }); return; }

  db.prepare(`UPDATE users SET status = 'Inactive', updated_at = datetime('now') WHERE id = ?`).run(req.params['id']);
  logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'DELETE', 'Users', req.params['id']);
  res.json({ deleted: true });
});

export default router;
