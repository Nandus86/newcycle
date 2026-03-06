/*
  Warnings:

  - Made the column `filename` on table `medias` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."medias" ALTER COLUMN "filename" SET NOT NULL;
