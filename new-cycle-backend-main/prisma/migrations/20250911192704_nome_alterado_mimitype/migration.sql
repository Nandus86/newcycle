/*
  Warnings:

  - You are about to drop the column `contentType` on the `medias` table. All the data in the column will be lost.
  - Added the required column `mimeType` to the `medias` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."medias_contentType_idx";

-- AlterTable
ALTER TABLE "public"."medias" DROP COLUMN "contentType",
ADD COLUMN     "mimeType" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "medias_mimeType_idx" ON "public"."medias"("mimeType");
