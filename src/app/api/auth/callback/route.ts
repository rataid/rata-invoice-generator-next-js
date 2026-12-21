import { appOrigin, completeAuthorization, safeNext } from '@/lib/auth/oauth';
import { fail } from '@/lib/auth/request';
import { clearOAuthCookie, createTokenSessionCookie, readOAuthCookie } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

const FAILED = 'Sign-in failed. Try again.';

function redirect(req: Request, path: string, cookies: string[]) {
  const headers = new Headers({ Location: new URL(path, appOrigin(req)).toString(), 'Cache-Control': 'no-store' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 302, headers });
}

const sameState = (a: string, b: string) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const pending = await readOAuthCookie(req);
  const code = params.get('code');
  const state = params.get('state');

  if (!pending || !code || !state || !sameState(state, pending.state)) {
    if (params.get('error')) console.error('oauth callback returned an error');
    return fail(FAILED, 400, { 'Set-Cookie': clearOAuthCookie() });
  }

  try {
    const tokens = await completeAuthorization(req, {
      clientId: pending.clientId,
      code,
      codeVerifier: pending.codeVerifier,
      iss: params.get('iss') || undefined
    });
    const session = await createTokenSessionCookie({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: Date.now() + (tokens.expires_in ?? 3600) * 1000,
      clientId: pending.clientId
    });
    if (!session) return fail(FAILED, 500, { 'Set-Cookie': clearOAuthCookie() });
    return redirect(req, safeNext(pending.next), [clearOAuthCookie(), session]);
  } catch (error) {
    console.error('oauth token exchange failed:', error instanceof Error ? `${error.name}: ${error.message}` : 'unknown error');
    return fail(FAILED, 502, { 'Set-Cookie': clearOAuthCookie() });
  }
}
