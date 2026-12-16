-- Everybody who agreed so far agreed to Anthropic.
CREATE TYPE "MentorProvider" AS ENUM ('ANTHROPIC', 'GOOGLE');

ALTER TABLE "MentorSettings" ADD COLUMN "provider" "MentorProvider" NOT NULL DEFAULT 'ANTHROPIC';
ALTER TABLE "MentorSettings" ALTER COLUMN "provider" DROP DEFAULT;
