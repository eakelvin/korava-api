import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { sql } from '../db.js';
import type { Article } from '../types/article.js';

async function seedArticles() {
  const filePath = path.join(process.cwd(), 'content/store/articles.json');
  const raw = await readFile(filePath, 'utf8');
  const articles = JSON.parse(raw) as Article[];

  if (!Array.isArray(articles) || articles.length === 0) {
    throw new Error('articles.json must be a non-empty array');
  }

  await sql`DELETE FROM articles`;

  for (const article of articles) {
    await sql`
      INSERT INTO articles (slug, data, published, updated_at)
      VALUES (
        ${article.slug},
        ${JSON.stringify(article)}::jsonb,
        ${article.published},
        NOW()
      )
    `;
  }

  console.log(`Articles ready: ${articles.length} rows`);
}

seedArticles().catch((error) => {
  console.error('Failed to seed articles:', error);
  process.exit(1);
});
