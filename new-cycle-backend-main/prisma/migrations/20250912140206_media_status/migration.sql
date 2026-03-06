-- CreateEnum
CREATE TYPE "public"."MediaStatus" AS ENUM ('PENDING', 'UPLOADED', 'ERROR');

-- AlterTable
ALTER TABLE "public"."medias" ADD COLUMN     "status" "public"."MediaStatus" NOT NULL DEFAULT 'PENDING';
