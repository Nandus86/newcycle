/*
  Warnings:

  - You are about to drop the `banners` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `product_images` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `mediaId` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `shortDescription` to the `products` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."product_images" DROP CONSTRAINT "product_images_productId_fkey";

-- AlterTable
ALTER TABLE "public"."medias" ADD COLUMN     "productId" TEXT;

-- AlterTable
ALTER TABLE "public"."posts" ADD COLUMN     "excerpt" TEXT,
ADD COLUMN     "mediaId" TEXT NOT NULL,
ADD COLUMN     "metaDescription" TEXT,
ADD COLUMN     "metaTitle" TEXT;

-- AlterTable
ALTER TABLE "public"."products" ADD COLUMN     "shortDescription" TEXT NOT NULL,
ADD COLUMN     "videoId" TEXT;

-- DropTable
DROP TABLE "public"."banners";

-- DropTable
DROP TABLE "public"."product_images";

-- CreateTable
CREATE TABLE "public"."_ProductGallery" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ProductGallery_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ProductGallery_B_index" ON "public"."_ProductGallery"("B");

-- AddForeignKey
ALTER TABLE "public"."products" ADD CONSTRAINT "products_videoId_fkey" FOREIGN KEY ("videoId") REFERENCES "public"."medias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."posts" ADD CONSTRAINT "posts_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "public"."medias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ProductGallery" ADD CONSTRAINT "_ProductGallery_A_fkey" FOREIGN KEY ("A") REFERENCES "public"."medias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."_ProductGallery" ADD CONSTRAINT "_ProductGallery_B_fkey" FOREIGN KEY ("B") REFERENCES "public"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
