-- CreateTable
CREATE TABLE "public"."partner_logos" (
    "id" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "link" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_logos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "partner_logos_createdAt_idx" ON "public"."partner_logos"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."partner_logos" ADD CONSTRAINT "partner_logos_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "public"."medias"("id") ON DELETE CASCADE ON UPDATE CASCADE;
