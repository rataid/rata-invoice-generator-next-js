import { QUESTION_IDS } from '@/lib/metabase/questions';
import { callSavedQuestion, type QuestionParameter } from '@/lib/metabase/api';
import { isConfigured } from '@/lib/metabase/server';

export const dynamic = 'force-dynamic';

const TAG = /^[a-z_][a-z0-9_]{0,40}$/i;

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  return Response.json({ configured: isConfigured() });
}

export async function POST(req: Request) {
  if (!isConfigured()) return fail('Metabase is not configured on the server.', 503);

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

  const result = await callSavedQuestion(id, parameters);
  if (!result.ok) return fail(result.error, result.status);
  return Response.json({ rows: result.rows, cols: result.cols });
}
