import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sql } from '../db.js';
import type { SiteContent } from '../types/site.js';

async function seedSite() {
  const filePath = path.join(process.cwd(), 'content/store/site.json');
  const raw = await readFile(filePath, 'utf8');
  const data = JSON.parse(raw) as SiteContent;

  const rows = await sql`
    INSERT INTO site_content (id, data, updated_at)
    VALUES (1, ${JSON.stringify(data)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
    RETURNING id, updated_at
  `;

  console.log('Site content ready:', rows[0]);
}

seedSite().catch((error) => {
  console.error('Failed to seed site content:', error);
  process.exit(1);
});
