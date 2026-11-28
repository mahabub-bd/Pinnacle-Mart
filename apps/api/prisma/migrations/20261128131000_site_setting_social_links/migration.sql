-- AlterTable
ALTER TABLE "SiteSetting"
ADD COLUMN     "facebook" TEXT NOT NULL DEFAULT 'https://www.facebook.com/pinnaclemart',
ADD COLUMN     "linkedin" TEXT NOT NULL DEFAULT 'https://www.linkedin.com/company/pinnaclemart',
ADD COLUMN     "youtube" TEXT NOT NULL DEFAULT 'https://www.youtube.com/@pinnaclemart';
