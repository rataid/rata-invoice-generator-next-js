import { fail, originMatchesHost } from '@/lib/auth/request';
import { db } from '@/lib/db/client';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, { params }: { params: { id: string; downloadId: string } }) {
  if (!originMatchesHost(req)) return fail('Forbidden.', 403);

  let body: any;
  try { body = await req.json(); } catch { return fail('Invalid request.', 400); }
  if (!body || body.failed !== true) return fail('Invalid request.', 400);

  try {
    const marked = await db.documentDownload.updateMany({
      where: {
        id: params.downloadId,
        documentId: params.id,
        failedAt: null
      },
      data: { failedAt: new Date() }
    });
    if (marked.count === 0) return fail('Download not found.', 404);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('download fail mark failed:', error instanceof Error ? error.name : 'unknown error');
    return fail('Could not update the download.', 503);
  }
}
