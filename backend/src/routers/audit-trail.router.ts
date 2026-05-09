import { Router, Request, Response } from 'express';
import db from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

// GET audit trail list
router.get('/', authenticate, (req: Request, res: Response): void => {
  const page = Math.max(1, parseInt(req.query['page'] as string) || 1);
  const limit = Math.min(100, parseInt(req.query['limit'] as string) || 20);
  const module = req.query['module'] as string;
  const action = req.query['action'] as string;
  const search = req.query['search'] as string;

  let where = '1=1';
  const params: unknown[] = [];

  if (module) {
    where += ` AND module = ?`;
    params.push(module);
  }
  if (action) {
    where += ` AND action = ?`;
    params.push(action);
  }
  if (search) {
    where += ` AND (user_email LIKE ? OR record_id LIKE ? OR action LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM audit_trail WHERE ${where}`).get(...params) as any).cnt;
  const offset = (page - 1) * limit;
  const items = db.prepare(
    `SELECT * FROM audit_trail WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset);

  res.json({ total, items, page, totalPages: Math.ceil(total / limit) });
});

export default router;
