import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../types/admin.js';

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }
  return secret;
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization header' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();

  if (!token) {
    res.status(401).json({ error: 'Missing token' });
    return;
  }

  try {
    const payload = jwt.verify(token, getJwtSecret()) as JwtPayload;

    if (typeof payload.adminId !== 'number' || typeof payload.email !== 'string') {
      res.status(401).json({ error: 'Invalid token payload' });
      return;
    }

    req.admin = { id: payload.adminId, email: payload.email };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export function signAdminToken(admin: { id: number; email: string }): string {
  const payload: JwtPayload = { adminId: admin.id, email: admin.email };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}
