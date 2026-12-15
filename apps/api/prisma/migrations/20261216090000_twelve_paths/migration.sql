-- AlterTable
ALTER TABLE "CareerPath" ADD COLUMN     "steps" TEXT[];

-- Courses and jobs stay with their path under its new address. The seed updates the texts and
-- adds the two new paths.
UPDATE "CareerPath" SET "slug" = 'frontend-development' WHERE "slug" = 'software-development';
UPDATE "CareerPath" SET "slug" = 'it-administration' WHERE "slug" = 'cybersecurity';
UPDATE "CareerPath" SET "slug" = 'technical-writing' WHERE "slug" = 'content-communication';
UPDATE "CareerPath" SET "slug" = 'it-recruitment' WHERE "slug" = 'people-talent';
