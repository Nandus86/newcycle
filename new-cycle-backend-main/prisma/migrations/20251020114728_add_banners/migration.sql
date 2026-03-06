-- CreateTable
CREATE TABLE "public"."banners" (
    "id" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "banners_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "banners_createdAt_idx" ON "public"."banners"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."banners" ADD CONSTRAINT "banners_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "public"."medias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
