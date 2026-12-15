-- CreateEnum
CREATE TYPE "MentorRole" AS ENUM ('STUDENT', 'AIRA');

-- CreateEnum
CREATE TYPE "MentorMessageStatus" AS ENUM ('COMPLETE', 'STOPPED', 'INTERRUPTED');

-- CreateTable
CREATE TABLE "MentorSettings" (
    "userId" UUID NOT NULL,
    "keepDays" INTEGER NOT NULL,
    "shareProfile" BOOLEAN NOT NULL,
    "consentedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorSettings_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "MentorConversation" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" VARCHAR(80) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastMessageAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MentorMessage" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "role" "MentorRole" NOT NULL,
    "content" TEXT NOT NULL,
    "status" "MentorMessageStatus" NOT NULL DEFAULT 'COMPLETE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MentorMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MentorUsage" (
    "userId" UUID NOT NULL,
    "day" DATE NOT NULL,
    "questions" INTEGER NOT NULL DEFAULT 0,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MentorUsage_pkey" PRIMARY KEY ("userId","day")
);

-- CreateIndex
CREATE INDEX "MentorConversation_userId_lastMessageAt_idx" ON "MentorConversation"("userId", "lastMessageAt");

-- CreateIndex
CREATE INDEX "MentorMessage_conversationId_id_idx" ON "MentorMessage"("conversationId", "id");

-- CreateIndex
CREATE INDEX "MentorUsage_day_idx" ON "MentorUsage"("day");

-- AddForeignKey
ALTER TABLE "MentorSettings" ADD CONSTRAINT "MentorSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorConversation" ADD CONSTRAINT "MentorConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorMessage" ADD CONSTRAINT "MentorMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "MentorConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MentorUsage" ADD CONSTRAINT "MentorUsage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

