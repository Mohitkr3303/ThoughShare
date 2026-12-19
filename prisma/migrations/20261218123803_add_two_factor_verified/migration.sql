-- AlterTable
ALTER TABLE "User" ADD COLUMN     "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isTwoFactorVerified" BOOLEAN NOT NULL DEFAULT false;
