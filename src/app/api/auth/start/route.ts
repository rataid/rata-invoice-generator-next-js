import { beginAuthorization, safeNext } from '@/lib/auth/oauth';
import { createOAuthCookie } from '@/lib/auth/session';
import { fail } from '@/lib/auth/request';
import { isConfigured } from '@/lib/metabase/server';

export const dynamic = 'force-dynamic';

const UNREACHABLE = 'Metabase cannot be reached. Try again.';

export async function GET(req: Request) {
  const missingAppUrl = process.env.NODE_ENV === 'production' && !process.env.APP_URL;
  if (!isConfigured() || (process.env.SESSION_SECRET || '').length < 32 || missingAppUrl) {
    return fail('Metabase is not configured on the server.', 500);
  }
  const next = safeNext(new URL(req.url).searchParams.get('next'));
  const state = crypto.randomUUID() + crypto.randomUUID();
  try {
    const { authorizationUrl, codeVerifier, clientId } = await beginAuthorization(req, state);
    const cookie = await createOAuthCookie({ codeVerifier, state, next, clientId });
    if (!cookie) return fail('Metabase is not configured on the server.', 500);
    return new Response(null, {
      status: 302,
      headers: { Location: authorizationUrl.toString(), 'Set-Cookie': cookie, 'Cache-Control': 'no-store' }
    });
  } catch (error) {
    console.error('oauth start failed:', error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error');
    return fail(UNREACHABLE, 502);
  }
}
