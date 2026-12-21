import { fail, originMatchesHost } from '@/lib/auth/request';
import { readTokenSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { downloadState } from '@/lib/db/downloads';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await readTokenSession(req);
  if (!session) return fail('Not signed in.', 401);
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);

  let body: any;
  try { body = await req.json(); } catch { return fail('Invalid request.', 400); }
  if (!body || typeof body !== 'object' || typeof body.isSummary !== 'boolean') return fail('Invalid request.', 400);

  try {
    const result = await db.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<{ type: 'INVOICE' | 'RECEIPT' }[]>`SELECT "type" FROM "Document" WHERE "id" = ${params.id} FOR UPDATE`;
      if (locked.length === 0) return null;
      const { downloadCount, firstIsSummary } = await downloadState(tx, params.id);
      const isSummary = firstIsSummary ?? (locked[0].type === 'INVOICE' && body.isSummary);
      const copyMark = isSummary || downloadCount > 0;
      const row = await tx.documentDownload.create({
        data: { documentId: params.id, isSummary, copyMark },
        select: { id: true }
      });
      return { downloadId: row.id, copyMark };
    });
    if (!result) return fail('Document not found.', 404);
    return Response.json(result);
  } catch (error) {
    console.error('download start failed:', error instanceof Error ? error.name : 'unknown error');
    return fail('Could not start the download. Try again.', 503);
  }
}
