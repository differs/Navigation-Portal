import type { AdminSubmissionRecord } from '../../src/lib/admin';
import { categories } from '../../src/lib/data';

export const ADMIN_COOKIE_NAME = 'navigation_portal_admin';
export const TURNSTILE_TEST_SITE_KEY = '1x00000000000000000000AA';
export const TURNSTILE_TEST_SECRET_KEY = '1x0000000000000000000000000000000AA';
export const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0']);

const submissionTableSql = `
  CREATE TABLE IF NOT EXISTS admin_submissions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    category_id TEXT NOT NULL,
    locale TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_admin_submissions_created_at
    ON admin_submissions(created_at DESC);
`;

export type Env = Cloudflare.Env;

export type SubmissionRow = AdminSubmissionRecord;

export type TurnstileValidationResult =
  | { success: true; hostname?: string; 'error-codes'?: string[] }
  | { success: false; 'error-codes': string[] };

export function isLocalRequest(request: Request): boolean {
  return LOCAL_HOSTS.has(new URL(request.url).hostname);
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function resolveAdminToken(env: Env, request: Request): string | null {
  const token = env.ADMIN_TOKEN?.trim();
  if (token) return token;
  return isLocalRequest(request) ? 'dev-admin' : null;
}

export function resolveTurnstileSiteKey(env: Env, request: Request): string | null {
  const siteKey = env.TURNSTILE_SITE_KEY?.trim();
  if (siteKey) return siteKey;
  return isLocalRequest(request) ? TURNSTILE_TEST_SITE_KEY : null;
}

export function resolveTurnstileSecretKey(env: Env, request: Request): string | null {
  const secretKey = env.TURNSTILE_SECRET_KEY?.trim();
  if (secretKey) return secretKey;
  return isLocalRequest(request) ? TURNSTILE_TEST_SECRET_KEY : null;
}

export function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  return header.split(';').reduce<Record<string, string>>((cookies, chunk) => {
    const [rawKey, ...rest] = chunk.trim().split('=');
    if (!rawKey) return cookies;
    cookies[rawKey] = decodeURIComponent(rest.join('=') || '');
    return cookies;
  }, {});
}

export function getAdminCookie(request: Request): string | null {
  return parseCookies(request.headers.get('Cookie'))[ADMIN_COOKIE_NAME] ?? null;
}

export function isAdminAuthorized(env: Env, request: Request): boolean {
  const expected = resolveAdminToken(env, request);
  if (!expected) return false;
  return getAdminCookie(request) === expected;
}

export function buildAuthCookie(request: Request, token: string, maxAgeSeconds = 60 * 60 * 12): string {
  const secure = new URL(request.url).protocol === 'https:';
  return [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAgeSeconds}`,
    secure ? 'Secure' : null,
  ]
    .filter(Boolean)
    .join('; ');
}

export function clearAuthCookie(request: Request): string {
  const secure = new URL(request.url).protocol === 'https:';
  return [
    `${ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
    secure ? 'Secure' : null,
  ]
    .filter(Boolean)
    .join('; ');
}

export function htmlResponse(body: string, init: ResponseInit = {}): Response {
  return new Response(body, {
    ...init,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      ...(init.headers ?? {}),
    },
  });
}

export function redirectTo(request: Request, pathname: string, status = 303): Response {
  return Response.redirect(new URL(pathname, request.url), status);
}

export function getSubmissionCategories() {
  return categories.map((category) => ({
    id: category.id,
    name: category.locales.en.name,
  }));
}

export async function verifyTurnstile(request: Request, env: Env, token: string): Promise<TurnstileValidationResult> {
  const secret = resolveTurnstileSecretKey(env, request);
  if (!secret) {
    return { success: false, 'error-codes': ['missing-input-secret'] };
  }

  const payload = new FormData();
  payload.append('secret', secret);
  payload.append('response', token);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body: payload,
      signal: controller.signal,
    });
    return (await response.json()) as TurnstileValidationResult;
  } catch {
    return { success: false, 'error-codes': ['internal-error'] };
  } finally {
    clearTimeout(timeout);
  }
}

export async function handleLoginAction(request: Request, env: Env, payload: Record<string, unknown>): Promise<Response> {
  const expectedToken = resolveAdminToken(env, request);
  if (!expectedToken) {
    return request.headers.get('accept')?.includes('text/html')
      ? redirectTo(request, '/admin?error=invalid_token')
      : Response.json({ error: 'Admin token is not configured.' }, { status: 503 });
  }

  const token = typeof payload.token === 'string' ? payload.token.trim() : '';
  if (!token || token !== expectedToken) {
    return request.headers.get('accept')?.includes('text/html')
      ? redirectTo(request, '/admin?error=invalid_token')
      : Response.json({ error: 'Invalid admin token.' }, { status: 401 });
  }

  const turnstileToken = typeof payload['cf-turnstile-response'] === 'string'
    ? payload['cf-turnstile-response'].trim()
    : '';
  if (!turnstileToken) {
    return request.headers.get('accept')?.includes('text/html')
      ? redirectTo(request, '/admin?error=turnstile_failed')
      : Response.json({ error: 'Missing Turnstile token.' }, { status: 400 });
  }

  const validation = await verifyTurnstile(request, env, turnstileToken);
  if (!validation.success) {
    return request.headers.get('accept')?.includes('text/html')
      ? redirectTo(request, '/admin?error=turnstile_failed')
      : Response.json({ error: 'Turnstile verification failed.', details: validation['error-codes'] }, { status: 400 });
  }

  return new Response(null, {
    status: 303,
    headers: {
      Location: '/admin?status=logged-in',
      'Set-Cookie': buildAuthCookie(request, expectedToken),
    },
  });
}

export async function ensureSubmissionsTable(db: D1Database): Promise<void> {
  await db.exec(submissionTableSql);
}

export async function listSubmissions(db: D1Database, limit = 20): Promise<SubmissionRow[]> {
  await ensureSubmissionsTable(db);
  const result = await db
    .prepare(
      `SELECT
        id,
        name,
        url,
        category_id AS categoryId,
        locale,
        notes,
        status,
        created_at AS createdAt,
        updated_at AS updatedAt
      FROM admin_submissions
      ORDER BY created_at DESC
      LIMIT ?`,
    )
    .bind(limit)
    .all<SubmissionRow>();

  return result.results ?? [];
}

export async function insertSubmission(db: D1Database, submission: AdminSubmissionRecord): Promise<void> {
  await ensureSubmissionsTable(db);
  await db
    .prepare(
      `INSERT INTO admin_submissions (
        id,
        name,
        url,
        category_id,
        locale,
        notes,
        status,
        created_at,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      submission.id,
      submission.name,
      submission.url,
      submission.categoryId,
      submission.locale,
      submission.notes ?? null,
      submission.status,
      submission.createdAt,
      submission.updatedAt,
    )
    .run();
}
