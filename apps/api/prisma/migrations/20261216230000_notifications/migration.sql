-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('WORK_ACCEPTED', 'WORK_CHANGES_REQUESTED', 'COHORT_APPROVED', 'COHORT_DECLINED', 'COHORT_CHANGED', 'COHORT_CANCELLED', 'EVENT_SOON', 'EVENT_CHANGED', 'EVENT_CANCELLED', 'POST_COMMENTED', 'CONTENT_HIDDEN', 'CONTENT_RESTORED');

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "remindedAt" TIMESTAMPTZ(3);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "subject" VARCHAR(120) NOT NULL,
    "link" VARCHAR(200) NOT NULL,
    "readAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notification_userId_createdAt_idx" ON "Notification"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

