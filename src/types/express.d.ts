import type { AdminPublic } from './admin.js';

declare global {
  namespace Express {
    interface Request {
      admin?: AdminPublic;
    }
  }
}

export {};
