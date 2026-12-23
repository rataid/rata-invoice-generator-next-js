import { cookies } from 'next/headers';
import { fail, originMatchesHost } from '@/lib/auth/request';
import { SESSION_COOKIE, SESSION_SECONDS, createSession, credentialsMatch } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);

  let body: any;
  try { body = await req.json(); } catch { return fail('Invalid request.', 400); }
  if (!body || typeof body.username !== 'string' || typeof body.password !== 'string') return fail('Invalid request.', 400);

  const token = await createSession();
  if (!token) return fail('Login is not set up. Set APP_USERNAME and APP_PASSWORD in .env.', 503);

  if (!(await credentialsMatch(body.username, body.password))) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return fail('Wrong username or password.', 401);
  }

  const https = new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https';
  cookies().set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: https, path: '/', maxAge: SESSION_SECONDS });
  return Response.json({ ok: true });
}
