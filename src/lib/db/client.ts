import { PrismaClient } from "@prisma/client";

const globalForDb = globalThis as unknown as { prismaClient?: PrismaClient };

export const db = globalForDb.prismaClient ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForDb.prismaClient = db;
