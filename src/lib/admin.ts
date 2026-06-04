import { categories, localeOrder, type CategoryId, type Locale } from './data';

export type AdminSubmissionInput = {
  name: string;
  url: string;
  categoryId: CategoryId;
  locale: Locale;
  notes?: string;
};

export type AdminSubmissionRecord = AdminSubmissionInput & {
  id: string;
  status: 'pending';
  createdAt: string;
  updatedAt: string;
};

export type AdminValidationResult =
  | { ok: true; value: AdminSubmissionInput }
  | { ok: false; error: string };

const categoryIds = new Set(categories.map((category) => category.id));
const locales = new Set(localeOrder);

function normalizeString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseAdminSubmission(input: unknown): AdminValidationResult {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Submission payload is required.' };
  }

  const payload = input as Record<string, unknown>;
  const name = normalizeString(payload.name);
  if (!name) {
    return { ok: false, error: 'Site name is required.' };
  }

  const rawUrl = normalizeString(payload.url);
  if (!rawUrl) {
    return { ok: false, error: 'URL is required.' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
  } catch {
    return { ok: false, error: 'URL must be valid.' };
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return { ok: false, error: 'URL must start with http or https.' };
  }

  const categoryId = normalizeString(payload.categoryId) as CategoryId;
  if (!categoryIds.has(categoryId)) {
    return { ok: false, error: 'Category is invalid.' };
  }

  const locale = normalizeString(payload.locale) as Locale;
  if (!locales.has(locale)) {
    return { ok: false, error: 'Locale is invalid.' };
  }

  const notes = normalizeString(payload.notes);

  return {
    ok: true,
    value: {
      name,
      url: parsedUrl.toString(),
      categoryId,
      locale,
      notes: notes || undefined,
    },
  };
}

export function buildAdminSubmissionRecord(input: AdminSubmissionInput, id: string, timestamp: string): AdminSubmissionRecord {
  return {
    ...input,
    id,
    status: 'pending',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
