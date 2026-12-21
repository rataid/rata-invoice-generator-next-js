-- CreateEnum
CREATE TYPE "DocType" AS ENUM ('INVOICE', 'RECEIPT');

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "type" "DocType" NOT NULL,
    "orderId" TEXT NOT NULL,
    "orderRef" TEXT NOT NULL,
    "numberDocument" TEXT NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Document_numberDocument_key" ON "Document"("numberDocument");

-- CreateIndex
CREATE INDEX "Document_orderRef_idx" ON "Document"("orderRef");

-- CreateIndex
CREATE UNIQUE INDEX "Document_orderId_type_key" ON "Document"("orderId", "type");
