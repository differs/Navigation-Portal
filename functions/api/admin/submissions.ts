import { buildAdminSubmissionRecord, parseAdminSubmission } from '../../../src/lib/admin';
import {
  insertSubmission,
  isAdminAuthorized,
  redirectTo,
  type Env,
  verifyTurnstile,
} from '../../_shared/admin';

function getTurnstileToken(payload: Record<string, unknown>): string {
  const value = payload['cf-turnstile-response'] ?? payload.turnstileToken;
  return typeof value === 'string' ? value.trim() : '';
}

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method === 'GET') {
    if (!isAdminAuthorized(context.env, context.request)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return Response.json({ ok: true }, { status: 200 });
  }

  if (context.request.method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'GET, POST' },
    });
  }

  if (!isAdminAuthorized(context.env, context.request)) {
    return context.request.headers.get('accept')?.includes('text/html')
      ? redirectTo(context.request, '/admin?error=unauthorized')
      : Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!context.env.DB) {
    return context.request.headers.get('accept')?.includes('text/html')
      ? redirectTo(context.request, '/admin?error=db_missing')
      : Response.json({ error: 'D1 binding DB is missing.' }, { status: 503 });
  }

  const contentType = context.request.headers.get('content-type') ?? '';
  const payload =
    contentType.includes('application/json')
      ? ((await context.request.json()) as Record<string, unknown>)
      : Object.fromEntries((await context.request.formData()).entries());

  const turnstileToken = getTurnstileToken(payload);
  if (!turnstileToken) {
    return context.request.headers.get('accept')?.includes('text/html')
      ? redirectTo(context.request, '/admin?error=turnstile_failed')
      : Response.json({ error: 'Missing Turnstile token.' }, { status: 400 });
  }

  const validation = await verifyTurnstile(context.request, context.env, turnstileToken);
  if (!validation.success) {
    return context.request.headers.get('accept')?.includes('text/html')
      ? redirectTo(context.request, '/admin?error=turnstile_failed')
      : Response.json({ error: 'Turnstile verification failed.', details: validation['error-codes'] }, { status: 400 });
  }

  const parsed = parseAdminSubmission(payload);
  if (!parsed.ok) {
    return context.request.headers.get('accept')?.includes('text/html')
      ? redirectTo(context.request, '/admin?error=invalid_submission')
      : Response.json({ error: parsed.error }, { status: 400 });
  }

  const now = new Date().toISOString();
  const submission = buildAdminSubmissionRecord(parsed.value, crypto.randomUUID(), now);
  await insertSubmission(context.env.DB, submission);

  return context.request.headers.get('accept')?.includes('text/html')
    ? redirectTo(context.request, '/admin?status=submitted')
    : Response.json({ ok: true, submission }, { status: 201 });
};
