import { clearAuthCookie, type Env } from '../../_shared/admin';

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: { Allow: 'POST' },
    });
  }

  return new Response(null, {
    status: 303,
    headers: {
      Location: '/admin?status=logged-out',
      'Set-Cookie': clearAuthCookie(context.request),
    },
  });
};
