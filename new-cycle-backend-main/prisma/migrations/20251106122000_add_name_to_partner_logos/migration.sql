-- AlterTable
ALTER TABLE "public"."partner_logos" ADD COLUMN     "name" TEXT NOT NULL DEFAULT '';

-- Backfill existing rows with placeholder name if any
UPDATE "public"."partner_logos" SET "name" = 'Partner Logo' WHERE "name" = '';
