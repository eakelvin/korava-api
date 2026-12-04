import { Router } from 'express';
import bcrypt from 'bcrypt';
import { sql } from '../db.js';
import { signAdminToken } from '../middleware/auth.js';
import type { Admin } from '../types/admin.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || !email.trim()) {
    res.status(400).json({ error: 'email is required' });
    return;
  }
  if (typeof password !== 'string' || !password) {
    res.status(400).json({ error: 'password is required' });
    return;
  }

  try {
    const rows = (await sql`
      SELECT id, email, password_hash, created_at
      FROM admins
      WHERE email = ${email.trim().toLowerCase()}
      LIMIT 1
    `) as Admin[];

    const admin = rows[0];

    if (!admin) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(password, admin.password_hash);

    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signAdminToken({ id: admin.id, email: admin.email });

    res.json({
      token,
      admin: { id: admin.id, email: admin.email },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Login failed';
    res.status(500).json({ error: message });
  }
});

export default router;
