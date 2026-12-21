import type { Prisma } from '@prisma/client';
import { fail } from '@/lib/auth/request';
import { readTokenSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';

export const dynamic = 'force-dynamic';

const MAX_ITEMS = 200;
const MAX_QUERY_LENGTH = 100;

export async function GET(req: Request) {
  const session = await readTokenSession(req);
  if (!session) return fail('Not signed in.', 401);

  const params = new URL(req.url).searchParams;
  const q = (params.get('q') ?? '').trim();
  const type = params.get('type') || undefined;
  const month = params.get('month') || undefined;
  const year = params.get('year') || undefined;

  if (q.length > MAX_QUERY_LENGTH) return fail('Invalid search.', 400);
  if (type !== undefined && type !== 'INVOICE' && type !== 'RECEIPT') return fail('Invalid type.', 400);
  if (month !== undefined && !(/^\d{1,2}$/.test(month) && Number(month) >= 1 && Number(month) <= 12)) {
    return fail('Invalid month.', 400);
  }
  if (year !== undefined && !/^\d{4}$/.test(year)) return fail('Invalid year.', 400);

  const where: Prisma.DocumentWhereInput = {};
  if (q) {
    where.OR = [
      { numberDocument: { startsWith: q } },
      { orderId: { startsWith: q } },
      { orderRef: { startsWith: q } }
    ];
  }
  const paddedMonth = month ? month.padStart(2, '0') : undefined;
  if (paddedMonth && year) where.numberDocument = { endsWith: `/${paddedMonth}/${year}` };
  else if (paddedMonth) where.numberDocument = { contains: `/${paddedMonth}/` };
  else if (year) where.numberDocument = { endsWith: `/${year}` };

  try {
    const [items, invoices, receipts] = await Promise.all([
      db.document.findMany({
        where: type ? { ...where, type } : where,
        orderBy: { createdAt: 'desc' },
        take: MAX_ITEMS,
        select: { id: true, type: true, numberDocument: true, orderId: true, orderRef: true, createdAt: true,
          _count: { select: { downloads: { where: { failedAt: null } } } } }
      }),
      db.document.count({ where: { ...where, type: 'INVOICE' } }),
      db.document.count({ where: { ...where, type: 'RECEIPT' } })
    ]);
    return Response.json({ items: items.map(({ _count, ...item }) => ({ ...item, downloads: _count.downloads })), counts: { INVOICE: invoices, RECEIPT: receipts } });
  } catch (error) {
    console.error('document search failed:', error instanceof Error ? error.name : 'unknown error');
    return fail('Could not load documents. Try again.', 500);
  }
}
