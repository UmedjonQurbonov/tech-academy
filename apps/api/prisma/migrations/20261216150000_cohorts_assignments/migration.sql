-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('SUBMITTED', 'CHANGES_REQUESTED', 'ACCEPTED');

-- CreateEnum
CREATE TYPE "CohortLanguage" AS ENUM ('ENGLISH', 'RUSSIAN', 'TAJIK');

-- CreateEnum
CREATE TYPE "CohortStatus" AS ENUM ('CLOSED', 'OPEN', 'CANCELLED');

-- CreateEnum
CREATE TYPE "CohortApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'DECLINED');

-- AlterTable
ALTER TABLE "Lesson" ADD COLUMN     "dueWeek" INTEGER,
ADD COLUMN     "isAssignment" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "materials" JSONB NOT NULL DEFAULT '[]';

-- AlterTable
ALTER TABLE "UserProfile" ADD COLUMN     "headline" VARCHAR(120) NOT NULL DEFAULT '',
ADD COLUMN     "teacherBio" VARCHAR(500) NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "Submission" (
    "id" UUID NOT NULL,
    "enrollmentId" UUID NOT NULL,
    "lessonId" UUID NOT NULL,
    "text" VARCHAR(5000) NOT NULL,
    "link" VARCHAR(300) NOT NULL DEFAULT '',
    "status" "SubmissionStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "feedback" VARCHAR(3000) NOT NULL DEFAULT '',
    "reviewedAt" TIMESTAMPTZ(3),

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cohort" (
    "id" UUID NOT NULL,
    "courseId" UUID NOT NULL,
    "status" "CohortStatus" NOT NULL DEFAULT 'CLOSED',
    "startsOn" DATE NOT NULL,
    "weeks" INTEGER NOT NULL,
    "weeklyHours" INTEGER NOT NULL,
    "language" "CohortLanguage" NOT NULL,
    "schedule" VARCHAR(160) NOT NULL DEFAULT '',
    "meetingUrl" VARCHAR(300) NOT NULL DEFAULT '',
    "capacity" INTEGER,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Cohort_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CohortApplication" (
    "id" UUID NOT NULL,
    "cohortId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "message" VARCHAR(1000) NOT NULL,
    "status" "CohortApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CohortApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Submission_lessonId_idx" ON "Submission"("lessonId");

-- CreateIndex
CREATE INDEX "Submission_status_submittedAt_idx" ON "Submission"("status", "submittedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Submission_enrollmentId_lessonId_key" ON "Submission"("enrollmentId", "lessonId");

-- CreateIndex
CREATE INDEX "Cohort_courseId_startsOn_idx" ON "Cohort"("courseId", "startsOn");

-- CreateIndex
CREATE INDEX "CohortApplication_userId_idx" ON "CohortApplication"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "CohortApplication_cohortId_userId_key" ON "CohortApplication"("cohortId", "userId");

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_enrollmentId_fkey" FOREIGN KEY ("enrollmentId") REFERENCES "Enrollment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cohort" ADD CONSTRAINT "Cohort_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CohortApplication" ADD CONSTRAINT "CohortApplication_cohortId_fkey" FOREIGN KEY ("cohortId") REFERENCES "Cohort"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CohortApplication" ADD CONSTRAINT "CohortApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

