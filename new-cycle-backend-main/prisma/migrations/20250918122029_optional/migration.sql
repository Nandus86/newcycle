-- DropForeignKey
ALTER TABLE "public"."posts" DROP CONSTRAINT "posts_mediaId_fkey";

-- AlterTable
ALTER TABLE "public"."posts" ALTER COLUMN "mediaId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."posts" ADD CONSTRAINT "posts_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "public"."medias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
