import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import db, { logAuditTrail } from '../db';
import { config } from '../config';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', validate(loginSchema), (req: Request, res: Response): void => {
  const { email, password } = req.body as { email: string; password: string };

  const user = db.prepare(`SELECT * FROM users WHERE email = ? AND status = 'Active'`).get(email) as any;
  if (!user) {
    res.status(401).json({ error: 'Invalid credentials', message: 'Email or password is incorrect' });
    return;
  }

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid credentials', message: 'Email or password is incorrect' });
    return;
  }

  // Update last login
  db.prepare(`UPDATE users SET last_login = datetime('now') WHERE id = ?`).run(user.id);

  const roles = (() => { try { return JSON.parse(user.roles); } catch { return []; } })();

  const payload = {
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    roles,
    organizationId: user.organization_id,
  };

  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] });

  logAuditTrail(user.id, user.email, 'LOGIN', 'Auth', user.id);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      roles,
      organizationId: user.organization_id,
    },
  });
});

router.post('/logout', authenticate, (req: Request, res: Response): void => {
  if (req.user) {
    logAuditTrail(req.user.id, req.user.email, 'LOGOUT', 'Auth', req.user.id);
  }
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', authenticate, (req: Request, res: Response): void => {
  const user = db.prepare(`
    SELECT u.id, u.email, u.first_name, u.last_name, u.roles, u.employee_id,
           u.organization_id, u.site_id, u.department_id, u.status, u.last_login,
           o.name as organization_name, s.name as site_name, d.name as department_name
    FROM users u
    LEFT JOIN organizations o ON u.organization_id = o.id
    LEFT JOIN sites s ON u.site_id = s.id
    LEFT JOIN departments d ON u.department_id = d.id
    WHERE u.id = ?
  `).get(req.user!.id) as any;

  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(user);
});

export default router;
