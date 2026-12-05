import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sql } from '../db.js';
import type { AboutContent } from '../types/about.js';

async function seedAbout() {
  const filePath = path.join(process.cwd(), 'content/store/about.json');
  const raw = await readFile(filePath, 'utf8');
  const data = JSON.parse(raw) as AboutContent;

  const rows = await sql`
    INSERT INTO about_content (id, data, updated_at)
    VALUES (1, ${JSON.stringify(data)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
    RETURNING id, updated_at
  `;

  console.log('About content ready:', rows[0]);
}

seedAbout().catch((error) => {
  console.error('Failed to seed about content:', error);
  process.exit(1);
});
