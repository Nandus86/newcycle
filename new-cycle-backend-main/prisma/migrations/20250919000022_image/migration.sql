/*
  Warnings:

  - You are about to drop the column `mediaId` on the `posts` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."posts" DROP CONSTRAINT "posts_mediaId_fkey";

-- AlterTable
ALTER TABLE "public"."posts" DROP COLUMN "mediaId",
ADD COLUMN     "featuredImageId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."posts" ADD CONSTRAINT "posts_featuredImageId_fkey" FOREIGN KEY ("featuredImageId") REFERENCES "public"."medias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
