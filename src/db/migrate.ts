import 'dotenv/config';
import { sql } from '../db.js';

async function migrate() {
  await sql`
    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT NOT NULL,
      country TEXT NOT NULL,
      service_of_interest TEXT NOT NULL,
      budget TEXT,
      description TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  console.log('Migration complete: contacts and admins tables ready');
}

migrate().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
