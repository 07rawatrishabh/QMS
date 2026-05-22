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

/**
 * 21 CFR Part 11 Audit Trail Field State Diff Viewer
 * GET /api/v1/audit-trail/diff/:module/:recordId
 */
router.get('/diff/:module/:recordId', authenticate, (req: Request, res: Response): void => {
  const { module, recordId } = req.params;
  const logs = db.prepare(`
    SELECT * FROM audit_trail
    WHERE module = ? AND record_id = ?
    ORDER BY id ASC
  `).all(module, recordId) as any[];

  if (logs.length === 0) {
    res.status(404).json({ error: 'No audit trail history found for this record' });
    return;
  }

  const historyDiffs = logs.map((log, index) => {
    let parsedChanges = null;
    try {
      if (log.changes) parsedChanges = JSON.parse(log.changes);
    } catch (e) {
      parsedChanges = log.changes;
    }

    return {
      revision: index + 1,
      audit_id: log.id,
      timestamp: log.created_at,
      action: log.action,
      modified_by: log.user_email,
      ip_address: log.ip_address || '127.0.0.1',
      field_changes: parsedChanges || { status: 'RECORD_INITIALIZED' }
    };
  });

  res.json({
    module,
    record_id: recordId,
    total_revisions: historyDiffs.length,
    history: historyDiffs
  });
});

export default router;
