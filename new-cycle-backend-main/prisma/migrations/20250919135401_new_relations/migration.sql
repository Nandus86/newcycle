/*
  Warnings:

  - You are about to drop the column `productId` on the `medias` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."medias" DROP COLUMN "productId";

-- CreateIndex
CREATE INDEX "medias_status_idx" ON "public"."medias"("status");

-- CreateIndex
CREATE INDEX "medias_isPublic_idx" ON "public"."medias"("isPublic");

-- CreateIndex
CREATE INDEX "medias_createdAt_idx" ON "public"."medias"("createdAt");
