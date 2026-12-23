import { cookies } from 'next/headers';
import { fail, originMatchesHost } from '@/lib/auth/request';
import { SESSION_COOKIE } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);
  cookies().delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
