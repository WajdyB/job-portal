/*
  Warnings:

  - You are about to drop the column `companyName` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `companySize` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `foundedYear` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `industry` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `location` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `logoUrl` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `website` on the `EmployerProfile` table. All the data in the column will be lost.
  - You are about to drop the column `employerId` on the `Job` table. All the data in the column will be lost.
  - Added the required column `companyId` to the `EmployerProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `companyId` to the `Job` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Job" DROP CONSTRAINT "Job_employerId_fkey";

-- AlterTable
ALTER TABLE "EmployerProfile" DROP COLUMN "companyName",
DROP COLUMN "companySize",
DROP COLUMN "description",
DROP COLUMN "foundedYear",
DROP COLUMN "industry",
DROP COLUMN "location",
DROP COLUMN "logoUrl",
DROP COLUMN "phone",
DROP COLUMN "website",
ADD COLUMN     "companyId" TEXT NOT NULL,
ADD COLUMN     "isPrimary" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "position" TEXT;

-- AlterTable
ALTER TABLE "Job" DROP COLUMN "employerId",
ADD COLUMN     "companyId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "website" TEXT,
    "location" TEXT,
    "phone" TEXT,
    "logoUrl" TEXT,
    "industry" TEXT,
    "companySize" TEXT,
    "foundedYear" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "EmployerProfile" ADD CONSTRAINT "EmployerProfile_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
