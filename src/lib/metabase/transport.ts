export class MetabaseError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.code = code;
  }
}

export const NOT_FOUND = 'not_found';

export function orderErrorMessage(err: unknown): string {
  const e = err as { code?: string; message?: string } | null;
  const code = e && e.code;
  if (code === NOT_FOUND) return String(e && e.message);
  if (code === 'forbidden' || code === 'unreachable' || code === 'server_not_connected') return String(e && e.message);
  if (code === 'tool_error') return 'Metabase refused the query: ' + (e && e.message);
  return 'Could not get the order: ' + ((e && e.message) || err);
}

export const errorText = (err: unknown): string => {
  const e = err as { code?: string; message?: string } | null;
  return (e && (e.code || e.message)) || String(err);
};

const codeOf = (status: number): string =>
  status === 403 ? 'forbidden' : status === 502 ? 'unreachable' : status === 503 ? 'server_not_connected' : 'tool_error';

// Never settles, so nothing after the redirect runs or shows an error
function redirectToSignIn(): Promise<null> {
  const next = encodeURIComponent(window.location.pathname + window.location.search);
  window.location.assign(`/api/auth/start?next=${next}`);
  return new Promise<null>(() => {});
}

// An empty value would leave the required parameter unset, so '-' is sent and simply matches nothing
const toParameters = (params: Record<string, string>) =>
  Object.entries(params).map(([id, v]) => ({ id, slug: null, value: v === '' ? '-' : v }));

export async function runQuestion<T>(id: number, params: Record<string, string>): Promise<T | null> {
  const res = await fetch('/api/metabase', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, parameters: toParameters(params) }),
    cache: 'no-store',
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) return redirectToSignIn();
  if (!res.ok) throw new MetabaseError(json.error || `Metabase request failed (${res.status})`, codeOf(res.status));
  const rows = json && json.rows;
  if (!rows) throw new Error('Unknown Metabase answer format.');
  if (!rows.length || rows[0][0] == null) return null;
  const cell = rows[0][0];
  return typeof cell === 'string' ? JSON.parse(cell) : cell;
}
