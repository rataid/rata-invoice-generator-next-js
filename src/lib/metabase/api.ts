import { metabaseUrl } from '@/lib/metabase/server';

export interface QuestionParameter {
  id: string;
  value: string;
}

export type QuestionResult =
  | { ok: true; rows: unknown[][]; cols: string[] }
  | { ok: false; status: number; error: string };

const NO_ACCESS = 'The Metabase API key cannot read this question. Ask a Metabase admin for access.';
const BAD_KEY = 'The Metabase API key was rejected. Check METABASE_API_KEY.';
const UNREACHABLE = 'Metabase cannot be reached. Try again.';
const GENERIC = 'Metabase could not run the question.';
const CALL_TIMEOUT_MS = 30_000;

const fail = (status: number, error: string): QuestionResult => ({ ok: false, status, error });

interface TemplateTag {
  id: string;
  name: string;
  type: string;
  label: string;
}

const tagCache = new Map<number, TemplateTag[]>();

const headers = () => ({ 'Content-Type': 'application/json', 'x-api-key': process.env.METABASE_API_KEY || '' });

async function templateTags(id: number): Promise<TemplateTag[]> {
  const cached = tagCache.get(id);
  if (cached) return cached;
  const res = await fetch(`${metabaseUrl()}/api/card/${id}?legacy-mbql=true`, { headers: headers(), signal: AbortSignal.timeout(CALL_TIMEOUT_MS), cache: 'no-store' });
  const card = res.ok ? await res.json().catch(() => null) : null;
  const query = card?.dataset_query;
  const raw = query?.native?.['template-tags'] ?? query?.stages?.[0]?.['template-tags'];
  const found: TemplateTag[] = raw && typeof raw === 'object'
    ? Object.values(raw as Record<string, any>).map((t) => ({
        id: String(t.id ?? t.name), name: String(t.name), type: String(t.type), label: String(t['display-name'] ?? t.name),
      }))
    : [];
  if (found.length) tagCache.set(id, found);
  return found;
}

const norm = (s: string) => s.toLowerCase().replace(/[\s-]+/g, '_');

function tagFor(tags: TemplateTag[], wanted: string): TemplateTag | undefined {
  const w = norm(wanted);
  return (
    tags.find((t) => norm(t.name) === w || norm(t.label) === w) ||
    tags.find((t) => norm(t.name).endsWith(`_${w}`) || norm(t.label).endsWith(`_${w}`)) ||
    (tags.length === 1 ? tags[0] : undefined)
  );
}

export async function callSavedQuestion(id: number, parameters: QuestionParameter[]): Promise<QuestionResult> {
  let res: Response;
  let known: TemplateTag[] = [];
  try {
    known = parameters.length ? await templateTags(id) : [];
    res = await fetch(`${metabaseUrl()}/api/card/${id}/query`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        parameters: parameters.map((p) => {
          const tag = tagFor(known, p.id);
          const name = tag ? tag.name : p.id;
          return { id: tag ? tag.id : p.id, type: 'category', target: ['variable', ['template-tag', name]], value: p.value };
        }),
      }),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
      cache: 'no-store',
    });
  } catch {
    return fail(502, UNREACHABLE);
  }

  if (res.status === 401) return fail(502, BAD_KEY);
  if (res.status === 403) return fail(403, NO_ACCESS);
  const text = await res.text().catch(() => '');
  let body: any = null;
  try { body = JSON.parse(text); } catch { body = null; }
  const data = body && typeof body === 'object' ? body.data : null;
  if (!res.ok || !data || body.error || !Array.isArray(data.rows) || !Array.isArray(data.cols)) {
    console.error('[metabase] question failed', {
      id, status: res.status, error: String(body?.error ?? text).slice(0, 300),
      sent: parameters.map((p) => p.id), templateTags: JSON.stringify(known.map((t) => ({ name: t.name, type: t.type, label: t.label }))),
    });
    return fail(502, GENERIC);
  }
  return { ok: true, rows: data.rows, cols: data.cols.map((c: { name: string }) => c.name) };
}
