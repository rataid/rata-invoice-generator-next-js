import { refreshTokens } from '@/lib/auth/oauth';
import { clearSessionCookie, createTokenSessionCookie, readTokenSession } from '@/lib/auth/session';
import { QUESTION_IDS } from '@/lib/metabase/questions';
import { callSavedQuestion, SESSION_ENDED, type QuestionParameter } from '@/lib/metabase/mcp';
import { isConfigured } from '@/lib/metabase/server';

export const dynamic = 'force-dynamic';

const TAG = /^[a-z_][a-z0-9_]{0,40}$/i;
const REFRESH_WINDOW_MS = 60_000;

const fail = (error: string, status: number, headers?: Record<string, string>) =>
  Response.json({ error }, { status, headers });

const sessionEnded = () => fail(SESSION_ENDED, 401, { 'Set-Cookie': clearSessionCookie() });

export async function GET() {
  return Response.json({ configured: isConfigured() });
}

export async function POST(req: Request) {
  if (!isConfigured()) return fail('Metabase is not configured on the server.', 503);
  let session = await readTokenSession(req);
  if (!session) return sessionEnded();

  let body: any;
  try { body = await req.json(); } catch { return fail('Invalid request.', 400); }

  if (!body || typeof body !== 'object') return fail('Invalid request.', 400);

  const id = body.id;
  if (typeof id !== 'number' || !QUESTION_IDS.has(id)) return fail('Question not allowed.', 403);

  const params: any[] = Array.isArray(body.parameters) ? body.parameters : [];
  if (params.length > 5) return fail('Too many parameters.', 400);
  const parameters: QuestionParameter[] = [];
  for (const p of params) {
    const tag = String((p && p.id) || '');
    const raw = p && p.value;
    const value = raw === null || raw === undefined || raw === '' ? '-' : String(raw);
    if (!TAG.test(tag) || value.length > 100) return fail('Invalid parameter.', 400);
    parameters.push({ id: tag, value });
  }

  let refreshedCookie: string | null = null;
  if (session.expiresAt - Date.now() < REFRESH_WINDOW_MS && session.refreshToken) {
    try {
      session = await refreshTokens(session);
      refreshedCookie = await createTokenSessionCookie(session);
      if (!refreshedCookie) return sessionEnded();
    } catch {
      return sessionEnded();
    }
  }

  const result = await callSavedQuestion(session, id, parameters);
  if (!result.ok) {
    if (result.sessionExpired) return fail(result.error, result.status, { 'Set-Cookie': clearSessionCookie() });
    return fail(result.error, result.status, refreshedCookie ? { 'Set-Cookie': refreshedCookie } : undefined);
  }
  return Response.json(
    { rows: result.rows, cols: result.cols },
    refreshedCookie ? { headers: { 'Set-Cookie': refreshedCookie } } : undefined
  );
}
