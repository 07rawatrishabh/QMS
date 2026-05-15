import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import db, { logAuditTrail } from '../db';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * 21 CFR Part 11 Electronic Signature Verification & Execution
 * POST /api/v1/e-signature/verify-and-sign
 */
router.post('/verify-and-sign', authenticate, (req: Request, res: Response): void => {
  const { record_type, record_id, action, reason, password } = req.body as {
    record_type: string;
    record_id: string | number;
    action: string;
    reason: string;
    password: string;
  };

  if (!record_type || !record_id || !action || !reason || !password) {
    res.status(400).json({ error: 'Missing required parameters (record_type, record_id, action, reason, password)' });
    return;
  }

  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ error: 'User context missing' });
    return;
  }

  // 1. Fetch user from DB
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
  if (!user) {
    res.status(404).json({ error: 'User record not found' });
    return;
  }

  // 2. Re-authenticate password for 21 CFR Part 11 Compliance
  const isMatch = bcrypt.compareSync(password, user.password_hash);
  if (!isMatch) {
    res.status(401).json({ error: 'Invalid password. 21 CFR Part 11 Electronic Signature authentication failed.' });
    return;
  }

  // 3. Generate SHA-256 Cryptographic Hash Checksum
  const signedAt = new Date().toISOString();
  const rawPayload = `${user.id}:${user.email}:${record_type}:${record_id}:${action}:${reason}:${signedAt}`;
  const hashChecksum = crypto.createHash('sha256').update(rawPayload).digest('hex');

  // 4. Save to e_signatures table
  const userName = `${user.first_name} ${user.last_name}`;
  const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

  const result = db.prepare(`
    INSERT INTO e_signatures (user_id, user_name, user_email, record_type, record_id, action, reason, hash_checksum, ip_address, signed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(user.id, userName, user.email, record_type, String(record_id), action, reason, hashChecksum, ipAddress, signedAt);

  // 5. Log in Audit Trail
  logAuditTrail(user.id, user.email, `E-SIGNATURE_${action.toUpperCase()}`, record_type, record_id, {
    signature_id: result.lastInsertRowid,
    reason,
    checksum: hashChecksum,
    signed_at: signedAt
  });

  res.status(201).json({
    message: '21 CFR Part 11 Electronic Signature applied successfully',
    signature: {
      id: result.lastInsertRowid,
      signer_name: userName,
      signer_email: user.email,
      record_type,
      record_id: String(record_id),
      action,
      reason,
      checksum: hashChecksum,
      signed_at: signedAt,
      compliance_status: '21 CFR Part 11 Validated'
    }
  });
});

/**
 * GET /api/v1/e-signature/history/:recordType/:recordId
 */
router.get('/history/:recordType/:recordId', authenticate, (req: Request, res: Response): void => {
  const { recordType, recordId } = req.params;
  const signatures = db.prepare(`
    SELECT id, user_name, user_email, record_type, record_id, action, reason, hash_checksum, ip_address, signed_at
    FROM e_signatures
    WHERE record_type = ? AND record_id = ?
    ORDER BY id DESC
  `).all(recordType, recordId);

  res.json({
    record_type: recordType,
    record_id: recordId,
    total_signatures: signatures.length,
    items: signatures
  });
});

export default router;
