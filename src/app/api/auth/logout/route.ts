import { clearSessionCookie } from '@/lib/auth/session';
import { fail, originMatchesHost } from '@/lib/auth/request';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': clearSessionCookie() } });
}
