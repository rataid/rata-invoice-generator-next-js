import { fail, originMatchesHost } from '@/lib/auth/request';
import { readTokenSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { formatNumber, nextRunning, suffixFor, type DocumentType } from '@/lib/numbering/number';

export const dynamic = 'force-dynamic';

const MAX_TRIES = 5;
const MAX_TEXT_LENGTH = 100;
const TYPES: readonly string[] = ['INVOICE', 'RECEIPT'];

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= MAX_TEXT_LENGTH;

const isUniqueViolation = (error: unknown) =>
  typeof error === 'object' && error !== null && (error as { code?: unknown }).code === 'P2002';

const publicFields = {
  id: true,
  type: true,
  orderId: true,
  orderRef: true,
  numberDocument: true,
  createdAt: true
} as const;

export async function POST(req: Request) {
  const session = await readTokenSession(req);
  if (!session) return fail('Not signed in.', 401);
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);

  let body: any;
  try { body = await req.json(); } catch { return fail('Invalid request.', 400); }
  if (!body || typeof body !== 'object') return fail('Invalid request.', 400);
  const { type, orderId, orderRef } = body;
  if (typeof type !== 'string' || !TYPES.includes(type) || !isText(orderId) || !isText(orderRef)) {
    return fail('Invalid request.', 400);
  }
  const documentType = type as DocumentType;

  try {
    for (let attempt = 0; attempt < MAX_TRIES; attempt++) {
      const existing = await db.document.findUnique({
        where: { orderId_type: { orderId, type: documentType } },
        select: publicFields
      });
      if (existing) return Response.json(existing);

      const now = new Date();
      const last = await db.document.findFirst({
        where: { type: documentType, numberDocument: { endsWith: suffixFor(documentType, now) } },
        orderBy: { numberDocument: 'desc' },
        select: { numberDocument: true }
      });
      const numberDocument = formatNumber(documentType, nextRunning(last?.numberDocument ?? null), now);
      try {
        const created = await db.document.create({
          data: { type: documentType, orderId, orderRef, numberDocument },
          select: publicFields
        });
        return Response.json(created);
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
      }
    }
    const settled = await db.document.findUnique({
      where: { orderId_type: { orderId, type: documentType } },
      select: publicFields
    });
    if (settled) return Response.json(settled);
  } catch (error) {
    console.error('document generate failed:', error instanceof Error ? error.name : 'unknown error');
    return fail('Could not issue a number. Try again.', 503);
  }
  console.error('document generate failed:', 'retries exhausted');
  return fail('Could not issue a number. Try again.', 503);
}
