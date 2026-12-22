import type { Prisma } from '@prisma/client';
import { db } from './client';

export async function plainDownloadCount(client: Prisma.TransactionClient | typeof db, documentId: string): Promise<number> {
  return client.documentDownload.count({ where: { documentId, failedAt: null, isSummary: false } });
}
