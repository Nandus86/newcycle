-- AlterTable
ALTER TABLE "public"."products" ADD COLUMN     "featuredImageId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."products" ADD CONSTRAINT "products_featuredImageId_fkey" FOREIGN KEY ("featuredImageId") REFERENCES "public"."medias"("id") ON DELETE SET NULL ON UPDATE CASCADE;
