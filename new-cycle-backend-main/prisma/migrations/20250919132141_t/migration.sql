/*
  Warnings:

  - You are about to drop the column `featuredImageId` on the `posts` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."posts" DROP CONSTRAINT "posts_featuredImageId_fkey";

-- AlterTable
ALTER TABLE "public"."posts" DROP COLUMN "featuredImageId",
ADD COLUMN     "mediaId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."posts" ADD CONSTRAINT "posts_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "public"."medias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
