import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sql } from '../db.js';
import type { FounderContent } from '../types/founder.js';

async function seedFounder() {
  const filePath = path.join(process.cwd(), 'content/store/founder.json');
  const raw = await readFile(filePath, 'utf8');
  const data = JSON.parse(raw) as FounderContent;

  const rows = await sql`
    INSERT INTO founder_content (id, data, updated_at)
    VALUES (1, ${JSON.stringify(data)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
    RETURNING id, updated_at
  `;

  console.log('Founder content ready:', rows[0]);
}

seedFounder().catch((error) => {
  console.error('Failed to seed founder content:', error);
  process.exit(1);
});
