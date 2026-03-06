/*
  Warnings:

  - You are about to drop the column `durationSec` on the `medias` table. All the data in the column will be lost.
  - You are about to drop the column `provider` on the `medias` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."medias" DROP COLUMN "durationSec",
DROP COLUMN "provider";
