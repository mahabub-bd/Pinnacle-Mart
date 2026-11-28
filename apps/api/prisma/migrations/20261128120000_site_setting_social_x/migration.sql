-- AlterTable
ALTER TABLE "SiteSetting" DROP COLUMN "linkedin",
DROP COLUMN "github",
DROP COLUMN "facebook",
ADD COLUMN     "twitter" TEXT NOT NULL DEFAULT 'https://x.com/pinnaclemart';
