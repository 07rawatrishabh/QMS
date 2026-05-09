/**
 * Generic CRUD router factory.
 * Generates standard list/get/create/update/delete routes for any table.
 */
import { Router, Request, Response } from 'express';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

interface CrudOptions {
  table: string;
  module: string;
  /** Extra SQL joins to add to list/get queries */
  joins?: string;
  /** Extra columns to select */
  extraSelect?: string;
  /** Default WHERE clause for list (default '1=1') */
  defaultWhere?: string;
  /** Columns to search (for ?search= param) */
  searchCols?: string[];
  /** Columns that can be filtered by exact match via query params */
  filterCols?: string[];
  /** Column to order by (default 'id DESC') */
  orderBy?: string;
  /** If true, use soft-delete (set status = 'Inactive') */
  softDelete?: boolean;
}

export function crudRouter(opts: CrudOptions): Router {
  const {
    table,
    module,
    joins = '',
    extraSelect = '',
    defaultWhere = '1=1',
    searchCols = [],
    filterCols = [],
    orderBy = `${table}.id DESC`,
    softDelete = true,
  } = opts;

  const router = Router();
  const t = table;

  // ── LIST ──────────────────────────────────────────────────────────────────
  router.get('/', authenticate, (req: Request, res: Response): void => {
    const page = Math.max(1, parseInt(req.query['page'] as string) || 1);
    const limit = Math.min(100, parseInt(req.query['limit'] as string) || 10);
    const search = req.query['search'] as string | undefined;

    let where = defaultWhere;
    const params: unknown[] = [];

    if (search && searchCols.length > 0) {
      const clauses = searchCols.map(col => `${col} LIKE ?`).join(' OR ');
      where += ` AND (${clauses})`;
      searchCols.forEach(() => params.push(`%${search}%`));
    }

    for (const col of filterCols) {
      const val = req.query[col] as string | undefined;
      if (val) {
        const dbCol = col.includes('.') ? col : `${t}.${col}`;
        where += ` AND ${dbCol} = ?`;
        params.push(val);
      }
    }

    const total = (db.prepare(`SELECT COUNT(*) as cnt FROM ${t} ${joins} WHERE ${where}`).get(...params) as any).cnt;
    const offset = (page - 1) * limit;
    const items = db.prepare(
      `SELECT ${t}.*${extraSelect} FROM ${t} ${joins} WHERE ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
    ).all(...params, limit, offset);

    res.json({ total, items, page, totalPages: Math.ceil(total / limit) });
  });

  // ── GET ONE ───────────────────────────────────────────────────────────────
  router.get('/:id', authenticate, (req: Request, res: Response): void => {
    const item = db.prepare(
      `SELECT ${t}.*${extraSelect} FROM ${t} ${joins} WHERE ${t}.id = ?`
    ).get(req.params['id']);
    if (!item) { res.status(404).json({ error: `${module} not found` }); return; }
    res.json(item);
  });

  // ── CREATE ─────────────────────────────────────────────────────────────────
  router.post('/', authenticate, (req: Request, res: Response): void => {
    const body = req.body as Record<string, unknown>;
    const cols = Object.keys(body).filter(k => !['id', 'created_at', 'updated_at'].includes(k));
    if (cols.length === 0) { res.status(422).json({ error: 'No data provided' }); return; }

    const placeholders = cols.map(() => '?').join(', ');
    const values = cols.map(k => {
      const v = body[k];
      return (typeof v === 'object' && v !== null) ? JSON.stringify(v) : v;
    });

    try {
      const result = db.prepare(
        `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${placeholders})`
      ).run(...values);
      logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'CREATE', module, result.lastInsertRowid);
      const created = db.prepare(`SELECT * FROM ${t} WHERE id = ?`).get(result.lastInsertRowid);
      res.status(201).json(created);
    } catch (err: any) {
      if (err.message?.includes('UNIQUE')) {
        res.status(409).json({ error: 'Duplicate entry', message: err.message });
      } else {
        res.status(500).json({ error: 'Database error', message: err.message });
      }
    }
  });

  // ── UPDATE ─────────────────────────────────────────────────────────────────
  router.put('/:id', authenticate, (req: Request, res: Response): void => {
    const existing = db.prepare(`SELECT id FROM ${t} WHERE id = ?`).get(req.params['id']);
    if (!existing) { res.status(404).json({ error: `${module} not found` }); return; }

    const body = req.body as Record<string, unknown>;
    const cols = Object.keys(body).filter(k => !['id', 'created_at', 'updated_at'].includes(k));
    if (cols.length === 0) { res.status(422).json({ error: 'No data provided' }); return; }

    const setClauses = cols.map(k => `${k} = ?`).join(', ');
    const values = cols.map(k => {
      const v = body[k];
      return (typeof v === 'object' && v !== null) ? JSON.stringify(v) : v;
    });

    try {
      db.prepare(`UPDATE ${t} SET ${setClauses}, updated_at = datetime('now') WHERE id = ?`).run(...values, req.params['id']);
      logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'UPDATE', module, req.params['id'], body);
      const updated = db.prepare(`SELECT * FROM ${t} WHERE id = ?`).get(req.params['id']);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: 'Database error', message: err.message });
    }
  });

  // ── PATCH ──────────────────────────────────────────────────────────────────
  router.patch('/:id', authenticate, (req: Request, res: Response): void => {
    const existing = db.prepare(`SELECT id FROM ${t} WHERE id = ?`).get(req.params['id']);
    if (!existing) { res.status(404).json({ error: `${module} not found` }); return; }

    const body = req.body as Record<string, unknown>;
    const cols = Object.keys(body).filter(k => !['id', 'created_at', 'updated_at'].includes(k));
    if (cols.length === 0) { res.status(422).json({ error: 'No data provided' }); return; }

    const setClauses = cols.map(k => `${k} = ?`).join(', ');
    const values = cols.map(k => {
      const v = body[k];
      return (typeof v === 'object' && v !== null) ? JSON.stringify(v) : v;
    });

    db.prepare(`UPDATE ${t} SET ${setClauses}, updated_at = datetime('now') WHERE id = ?`).run(...values, req.params['id']);
    logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'PATCH', module, req.params['id'], body);
    const updated = db.prepare(`SELECT * FROM ${t} WHERE id = ?`).get(req.params['id']);
    res.json(updated);
  });

  // ── DELETE ─────────────────────────────────────────────────────────────────
  router.delete('/:id', authenticate, (req: Request, res: Response): void => {
    const existing = db.prepare(`SELECT id FROM ${t} WHERE id = ?`).get(req.params['id']);
    if (!existing) { res.status(404).json({ error: `${module} not found` }); return; }

    if (softDelete) {
      db.prepare(`UPDATE ${t} SET status = 'Inactive', updated_at = datetime('now') WHERE id = ?`).run(req.params['id']);
    } else {
      db.prepare(`DELETE FROM ${t} WHERE id = ?`).run(req.params['id']);
    }
    logAuditTrail(req.user?.id ?? null, req.user?.email ?? '', 'DELETE', module, req.params['id']);
    res.json({ deleted: true });
  });

  return router;
}
