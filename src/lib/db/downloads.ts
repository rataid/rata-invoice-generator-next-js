import type { Prisma } from '@prisma/client';
import { db } from './client';

export interface DownloadState {
  downloadCount: number;
  firstIsSummary: boolean | null;
}

export async function downloadState(client: Prisma.TransactionClient | typeof db, documentId: string): Promise<DownloadState> {
  const counted = { documentId, failedAt: null };
  const [downloadCount, first] = await Promise.all([
    client.documentDownload.count({ where: counted }),
    client.documentDownload.findFirst({ where: counted, orderBy: { createdAt: 'asc' }, select: { isSummary: true } })
  ]);
  return { downloadCount, firstIsSummary: first ? first.isSummary : null };
}
