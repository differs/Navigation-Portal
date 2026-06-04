import { handleLoginAction, type Env } from '../../_shared/admin';

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'POST' },
    });
  }

  const contentType = context.request.headers.get('content-type') ?? '';
  const payload =
    contentType.includes('application/json')
      ? ((await context.request.json()) as Record<string, unknown>)
      : Object.fromEntries((await context.request.formData()).entries());

  return handleLoginAction(context.request, context.env, payload);
};
