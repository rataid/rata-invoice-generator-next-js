import { Client, StreamableHTTPClientTransport, UnauthorizedError } from '@modelcontextprotocol/client';
import type { TokenSession } from '@/lib/auth/session';
import { metabaseUrl } from '@/lib/metabase/server';

export interface QuestionParameter {
  id: string;
  value: string;
}

export type McpResult =
  | { ok: true; rows: unknown[][]; cols: string[] }
  | { ok: false; status: number; error: string; sessionExpired?: boolean };

export const SESSION_ENDED = 'Your Metabase session has ended. Sign in again.';
const NO_MCP_ACCESS = 'Your Metabase account is not allowed to use the MCP server. Ask a Metabase admin for MCP access.';
const NO_DATA_ACCESS = 'You do not have access to this data in Metabase. Ask a Metabase admin for access.';
const UNREACHABLE = 'Metabase cannot be reached. Try again.';
const GENERIC = 'Metabase could not run the question.';
const UNKNOWN_FORMAT = 'Unknown Metabase answer format.';

const LOG_LIMIT = 300;
const CALL_TIMEOUT_MS = 30_000;
const UNREACHABLE_CODES = /ECONNREFUSED|ENOTFOUND|ETIMEDOUT|ECONNRESET|EAI_AGAIN|UND_ERR/;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const fail = (status: number, error: string, sessionExpired?: boolean): McpResult => ({
  ok: false,
  status,
  error,
  ...(sessionExpired ? { sessionExpired } : {}),
});

function shapeOf(value: unknown, depth = 0): unknown {
  if (Array.isArray(value)) return `array(${value.length})`;
  if (!isRecord(value)) return typeof value;
  if (depth >= 2) return 'object';
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shapeOf(v, depth + 1)]));
}

function pickTable(source: unknown): { rows: unknown[]; cols: unknown[] } | null {
  if (!isRecord(source)) return null;
  for (const candidate of [source, source.data]) {
    if (isRecord(candidate) && Array.isArray(candidate.rows) && Array.isArray(candidate.cols)) {
      return { rows: candidate.rows, cols: candidate.cols };
    }
  }
  return null;
}

function colName(col: unknown): string | null {
  if (typeof col === 'string') return col;
  if (isRecord(col) && typeof col.name === 'string') return col.name;
  return null;
}

export function toRows(result: { structuredContent?: unknown; content?: unknown }): McpResult {
  let table = pickTable(result.structuredContent);
  if (!table && Array.isArray(result.content)) {
    const block = result.content.find((c) => isRecord(c) && c.type === 'text' && typeof c.text === 'string');
    if (isRecord(block)) {
      try {
        table = pickTable(JSON.parse(block.text as string));
      } catch {
        table = null;
      }
    }
  }
  const cols = table && table.cols.map(colName);
  if (!table || !cols || cols.some((c) => c === null) || !table.rows.every(Array.isArray)) {
    console.error('[metabase] unknown result shape', {
      structuredContent: shapeOf(result.structuredContent),
      content: Array.isArray(result.content)
        ? result.content.map((c) => (isRecord(c) ? { type: c.type } : typeof c))
        : typeof result.content,
    });
    return fail(502, UNKNOWN_FORMAT);
  }
  return { ok: true, rows: table.rows as unknown[][], cols: cols as string[] };
}

function toolErrorText(result: { content?: unknown }): string {
  if (!Array.isArray(result.content)) return '';
  return result.content
    .map((c) => (isRecord(c) && c.type === 'text' && typeof c.text === 'string' ? c.text : ''))
    .join(' ')
    .slice(0, LOG_LIMIT);
}

function classify(id: number, status: number | null, text: string, isToolError: boolean): McpResult {
  const lower = text.toLowerCase();
  if (status === 401) return fail(401, SESSION_ENDED, true);
  if (status === 403) return fail(403, NO_MCP_ACCESS);
  if (isToolError && /permission|not allowed|access/.test(lower)) {
    return fail(403, /mcp/.test(lower) ? NO_MCP_ACCESS : NO_DATA_ACCESS);
  }
  console.error('[metabase] question failed', { id, status, text });
  return fail(502, GENERIC);
}

function statusOf(err: unknown): number | null {
  if (isRecord(err) && typeof err.status === 'number') return err.status;
  if (isRecord(err) && isRecord(err.data) && typeof err.data.status === 'number') return err.data.status;
  return null;
}

function isUnreachable(err: unknown): boolean {
  for (let e: unknown = err, hops = 0; e && hops < 4; hops++) {
    if (!isRecord(e) && !(e instanceof Error)) return false;
    const rec = e as { code?: unknown; message?: unknown; cause?: unknown };
    if (typeof rec.code === 'string' && UNREACHABLE_CODES.test(rec.code)) return true;
    if (e instanceof TypeError && /fetch failed/i.test(String(rec.message))) return true;
    e = rec.cause;
  }
  return false;
}

function classifyThrown(id: number, err: unknown): McpResult {
  const status = err instanceof UnauthorizedError ? 401 : statusOf(err);
  if (status === null && isUnreachable(err)) return fail(502, UNREACHABLE);
  const text = (err instanceof Error ? err.message : String(err)).slice(0, LOG_LIMIT);
  return classify(id, status, text, false);
}

export async function callSavedQuestion(
  session: TokenSession,
  id: number,
  parameters: QuestionParameter[]
): Promise<McpResult> {
  const client = new Client({ name: 'invoice-generator', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(`${metabaseUrl()}/api/metabase-mcp`), {
    authProvider: { token: async () => session.accessToken },
    onInsufficientScope: 'throw',
  });
  try {
    await client.connect(transport);
    const result = await client.callTool(
      { name: 'run_saved_question', arguments: { id, parameters, row_limit: 1 } },
      { timeout: CALL_TIMEOUT_MS }
    );
    if (result.isError) return classify(id, null, toolErrorText(result), true);
    return toRows(result);
  } catch (err) {
    return classifyThrown(id, err);
  } finally {
    await client.close().catch(() => {});
  }
}
