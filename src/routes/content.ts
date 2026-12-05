import { Router } from 'express';
import { sql } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import type { Article, ArticleBlock } from '../types/article.js';
import type { LocalizedString, SiteContent, SocialLink } from '../types/site.js';

const router = Router();

function isLocalizedString(value: unknown): value is LocalizedString {
  if (!value || typeof value !== 'object') return false;
  const { en, fr } = value as Record<string, unknown>;
  return typeof en === 'string' && typeof fr === 'string';
}

function isSocialLink(value: unknown): value is SocialLink {
  if (!value || typeof value !== 'object') return false;
  const { label, href } = value as Record<string, unknown>;
  return typeof label === 'string' && typeof href === 'string';
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function validateSiteContent(body: unknown): { data?: SiteContent; error?: string } {
  if (!isObject(body)) {
    return { error: 'Request body must be an object' };
  }

  const {
    name,
    email,
    phone,
    emailIsPlaceholder,
    location,
    streetAddress,
    addressLocality,
    addressRegion,
    addressCountry,
    postalCode,
    legalEntity,
    countryOfIncorporation,
    social,
  } = body;

  if (typeof name !== 'string') return { error: 'name must be a string' };
  if (typeof email !== 'string') return { error: 'email must be a string' };
  if (typeof phone !== 'string') return { error: 'phone must be a string' };
  if (typeof emailIsPlaceholder !== 'boolean') {
    return { error: 'emailIsPlaceholder must be a boolean' };
  }
  if (!isLocalizedString(location)) {
    return { error: 'location must be an object with en and fr strings' };
  }
  if (typeof streetAddress !== 'string') return { error: 'streetAddress must be a string' };
  if (typeof addressLocality !== 'string') return { error: 'addressLocality must be a string' };
  if (typeof addressRegion !== 'string') return { error: 'addressRegion must be a string' };
  if (typeof addressCountry !== 'string') return { error: 'addressCountry must be a string' };
  if (typeof postalCode !== 'string') return { error: 'postalCode must be a string' };
  if (typeof legalEntity !== 'string') return { error: 'legalEntity must be a string' };
  if (typeof countryOfIncorporation !== 'string') {
    return { error: 'countryOfIncorporation must be a string' };
  }
  if (!Array.isArray(social) || !social.every(isSocialLink)) {
    return { error: 'social must be an array of { label, href } objects' };
  }

  return {
    data: {
      name,
      email,
      phone,
      emailIsPlaceholder,
      location,
      streetAddress,
      addressLocality,
      addressRegion,
      addressCountry,
      postalCode,
      legalEntity,
      countryOfIncorporation,
      social,
    },
  };
}

function isArticleBlock(value: unknown): value is ArticleBlock {
  if (!isObject(value) || typeof value.type !== 'string') return false;

  if (value.type === 'p' || value.type === 'h2') {
    return isLocalizedString(value.text);
  }

  if (value.type === 'ul') {
    return Array.isArray(value.items) && value.items.every(isLocalizedString);
  }

  return false;
}

function validateArticle(body: unknown): { data?: Article; error?: string } {
  if (!isObject(body)) {
    return { error: 'Article must be an object' };
  }

  const { slug, category, title, summary, published, minutes, blocks } = body;

  if (typeof slug !== 'string' || !slug.trim()) return { error: 'slug is required' };
  if (typeof category !== 'string' || !category.trim()) return { error: 'category is required' };
  if (!isLocalizedString(title)) return { error: 'title must have en and fr strings' };
  if (!isLocalizedString(summary)) return { error: 'summary must have en and fr strings' };
  if (typeof published !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(published)) {
    return { error: 'published must be a YYYY-MM-DD date string' };
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes)) {
    return { error: 'minutes must be a number' };
  }
  if (!Array.isArray(blocks) || !blocks.every(isArticleBlock)) {
    return { error: 'blocks must be a valid array of content blocks' };
  }

  return {
    data: {
      slug: slug.trim(),
      category: category.trim(),
      title,
      summary,
      published,
      minutes,
      blocks,
    },
  };
}

function validateArticles(body: unknown): { data?: Article[]; error?: string } {
  if (!Array.isArray(body)) {
    return { error: 'Request body must be an array of articles' };
  }

  const articles: Article[] = [];

  for (const [index, item] of body.entries()) {
    const { data, error } = validateArticle(item);
    if (error || !data) {
      return { error: `articles[${index}]: ${error}` };
    }
    articles.push(data);
  }

  return { data: articles };
}

async function getSingleton(
  table: 'site_content' | 'about_content' | 'founder_content',
): Promise<unknown | null> {
  if (table === 'site_content') {
    const rows = await sql`SELECT data FROM site_content WHERE id = 1 LIMIT 1`;
    return rows[0]?.data ?? null;
  }
  if (table === 'about_content') {
    const rows = await sql`SELECT data FROM about_content WHERE id = 1 LIMIT 1`;
    return rows[0]?.data ?? null;
  }
  const rows = await sql`SELECT data FROM founder_content WHERE id = 1 LIMIT 1`;
  return rows[0]?.data ?? null;
}

async function putSingleton(
  table: 'site_content' | 'about_content' | 'founder_content',
  data: unknown,
): Promise<unknown> {
  const payload = JSON.stringify(data);

  if (table === 'site_content') {
    const rows = await sql`
      INSERT INTO site_content (id, data, updated_at)
      VALUES (1, ${payload}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE
      SET data = EXCLUDED.data, updated_at = NOW()
      RETURNING data
    `;
    return rows[0].data;
  }

  if (table === 'about_content') {
    const rows = await sql`
      INSERT INTO about_content (id, data, updated_at)
      VALUES (1, ${payload}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE
      SET data = EXCLUDED.data, updated_at = NOW()
      RETURNING data
    `;
    return rows[0].data;
  }

  const rows = await sql`
    INSERT INTO founder_content (id, data, updated_at)
    VALUES (1, ${payload}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
    RETURNING data
  `;
  return rows[0].data;
}

router.get('/site', async (_req, res) => {
  try {
    const data = await getSingleton('site_content');
    if (!data) {
      res.status(404).json({ error: 'Site content not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch site content';
    res.status(500).json({ error: message });
  }
});

router.put('/site', requireAuth, async (req, res) => {
  const { data, error } = validateSiteContent(req.body);
  if (error || !data) {
    res.status(400).json({ error });
    return;
  }

  try {
    res.json(await putSingleton('site_content', data));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update site content';
    res.status(500).json({ error: message });
  }
});

router.get('/about', async (_req, res) => {
  try {
    const data = await getSingleton('about_content');
    if (!data) {
      res.status(404).json({ error: 'About content not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch about content';
    res.status(500).json({ error: message });
  }
});

router.put('/about', requireAuth, async (req, res) => {
  if (!isObject(req.body)) {
    res.status(400).json({ error: 'Request body must be an object' });
    return;
  }

  try {
    res.json(await putSingleton('about_content', req.body));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update about content';
    res.status(500).json({ error: message });
  }
});

router.get('/founder', async (_req, res) => {
  try {
    const data = await getSingleton('founder_content');
    if (!data) {
      res.status(404).json({ error: 'Founder content not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch founder content';
    res.status(500).json({ error: message });
  }
});

router.put('/founder', requireAuth, async (req, res) => {
  if (!isObject(req.body)) {
    res.status(400).json({ error: 'Request body must be an object' });
    return;
  }

  try {
    res.json(await putSingleton('founder_content', req.body));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update founder content';
    res.status(500).json({ error: message });
  }
});

router.get('/articles', async (_req, res) => {
  try {
    const rows = await sql`
      SELECT data
      FROM articles
      ORDER BY published DESC
    `;
    res.json(rows.map((row) => row.data));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch articles';
    res.status(500).json({ error: message });
  }
});

router.get('/articles/:slug', async (req, res) => {
  try {
    const rows = await sql`
      SELECT data
      FROM articles
      WHERE slug = ${req.params.slug}
      LIMIT 1
    `;

    if (!rows[0]) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    res.json(rows[0].data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch article';
    res.status(500).json({ error: message });
  }
});

router.put('/articles', requireAuth, async (req, res) => {
  const { data, error } = validateArticles(req.body);
  if (error || !data) {
    res.status(400).json({ error });
    return;
  }

  try {
    await sql`DELETE FROM articles`;

    for (const article of data) {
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

    const rows = await sql`
      SELECT data
      FROM articles
      ORDER BY published DESC
    `;
    res.json(rows.map((row) => row.data));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update articles';
    res.status(500).json({ error: message });
  }
});

router.put('/articles/:slug', requireAuth, async (req, res) => {
  const { data, error } = validateArticle(req.body);
  if (error || !data) {
    res.status(400).json({ error });
    return;
  }

  if (data.slug !== req.params.slug) {
    res.status(400).json({ error: 'slug in body must match URL param' });
    return;
  }

  try {
    const rows = await sql`
      INSERT INTO articles (slug, data, published, updated_at)
      VALUES (
        ${data.slug},
        ${JSON.stringify(data)}::jsonb,
        ${data.published},
        NOW()
      )
      ON CONFLICT (slug) DO UPDATE
      SET data = EXCLUDED.data, published = EXCLUDED.published, updated_at = NOW()
      RETURNING data
    `;
    res.json(rows[0].data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update article';
    res.status(500).json({ error: message });
  }
});

router.delete('/articles/:slug', requireAuth, async (req, res) => {
  try {
    const rows = await sql`
      DELETE FROM articles
      WHERE slug = ${req.params.slug}
      RETURNING slug
    `;

    if (!rows[0]) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }

    res.status(204).send();
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete article';
    res.status(500).json({ error: message });
  }
});

export default router;
