import 'dotenv/config';
import bcrypt from 'bcrypt';
import { sql } from '../db.js';

async function seedAdmin() {
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.error('Usage: npm run db:seed-admin -- <email> <password>');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Password must be at least 8 characters');
    process.exit(1);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);

  const rows = await sql`
    INSERT INTO admins (email, password_hash)
    VALUES (${normalizedEmail}, ${passwordHash})
    ON CONFLICT (email)
    DO UPDATE SET password_hash = EXCLUDED.password_hash
    RETURNING id, email, created_at
  `;

  console.log('Admin ready:', rows[0]);
}

seedAdmin().catch((error) => {
  console.error('Failed to seed admin:', error);
  process.exit(1);
});
