/*
  Warnings:

  - You are about to drop the column `expiresAt` on the `accounts` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `verifications` table. All the data in the column will be lost.
  - You are about to drop the column `secret` on the `verifications` table. All the data in the column will be lost.
  - You are about to drop the column `target` on the `verifications` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[identifier,value]` on the table `verifications` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `identifier` to the `verifications` table without a default value. This is not possible if the table is not empty.
  - Added the required column `value` to the `verifications` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "verifications_name_target_key";

-- AlterTable
ALTER TABLE "accounts" DROP COLUMN "expiresAt",
ADD COLUMN     "accessTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "refreshTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "scope" TEXT;

-- AlterTable
ALTER TABLE "sessions" ADD COLUMN     "ipAddress" TEXT,
ADD COLUMN     "userAgent" TEXT;

-- AlterTable
ALTER TABLE "verifications" DROP COLUMN "name",
DROP COLUMN "secret",
DROP COLUMN "target",
ADD COLUMN     "identifier" VARCHAR(255) NOT NULL,
ADD COLUMN     "value" VARCHAR(255) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "verifications_identifier_value_key" ON "verifications"("identifier", "value");
