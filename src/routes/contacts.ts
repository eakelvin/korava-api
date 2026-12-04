import { Router } from 'express';
import { sql } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import type { Contact, CreateContactInput } from '../types/contact.js';

const router = Router();

function validateCreateContact(body: unknown): { data?: CreateContactInput; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body is required' };
  }

  const {
    name,
    email,
    company,
    country,
    serviceOfInterest,
    budget,
    description,
  } = body as Record<string, unknown>;

  if (typeof name !== 'string' || !name.trim()) {
    return { error: 'name is required' };
  }
  if (typeof email !== 'string' || !email.trim()) {
    return { error: 'email is required' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: 'email is invalid' };
  }
  if (typeof company !== 'string' || !company.trim()) {
    return { error: 'company is required' };
  }
  if (typeof country !== 'string' || !country.trim()) {
    return { error: 'country is required' };
  }
  if (typeof serviceOfInterest !== 'string' || !serviceOfInterest.trim()) {
    return { error: 'serviceOfInterest is required' };
  }
  if (typeof description !== 'string' || !description.trim()) {
    return { error: 'description is required' };
  }
  if (budget !== undefined && budget !== null && typeof budget !== 'string') {
    return { error: 'budget must be a string' };
  }

  return {
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: company.trim(),
      country: country.trim(),
      serviceOfInterest: serviceOfInterest.trim(),
      budget: typeof budget === 'string' && budget.trim() ? budget.trim() : undefined,
      description: description.trim(),
    },
  };
}

router.post('/', async (req, res) => {
  const { data, error } = validateCreateContact(req.body);

  if (error || !data) {
    res.status(400).json({ error });
    return;
  }

  try {
    const rows = (await sql`
      INSERT INTO contacts (
        name,
        email,
        company,
        country,
        service_of_interest,
        budget,
        description
      )
      VALUES (
        ${data.name},
        ${data.email},
        ${data.company},
        ${data.country},
        ${data.serviceOfInterest},
        ${data.budget ?? null},
        ${data.description}
      )
      RETURNING
        id,
        name,
        email,
        company,
        country,
        service_of_interest,
        budget,
        description,
        created_at
    `) as Contact[];

    res.status(201).json(rows[0]);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create contact';
    res.status(500).json({ error: message });
  }
});

router.get('/', requireAuth, async (_req, res) => {
  try {
    const contacts = (await sql`
      SELECT
        id,
        name,
        email,
        company,
        country,
        service_of_interest,
        budget,
        description,
        created_at
      FROM contacts
      ORDER BY created_at DESC
    `) as Contact[];

    res.json(contacts);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch contacts';
    res.status(500).json({ error: message });
  }
});

export default router;
