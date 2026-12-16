-- CreateEnum
CREATE TYPE "Language" AS ENUM ('en', 'ru', 'tg');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "language" "Language" NOT NULL DEFAULT 'en';

