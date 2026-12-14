/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'VERIFIED_REPORTER', 'AUTHORITY', 'MODERATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('MALE', 'FEMALE', 'OTHER', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "CaseType" AS ENUM ('MISSING', 'FOUND_PERSON');

-- CreateEnum
CREATE TYPE "MissingStatus" AS ENUM ('PENDING_REVIEW', 'ACTIVE', 'FOUND', 'REUNITED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "FamilyRelationship" AS ENUM ('PARENT', 'SPOUSE', 'SIBLING', 'CHILD', 'GUARDIAN', 'RELATIVE', 'FRIEND', 'OTHER');

-- CreateEnum
CREATE TYPE "SightingStatus" AS ENUM ('PENDING', 'VERIFIED', 'FALSE_LEAD', 'RESOLVED');

-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "phone" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family" (
    "id" TEXT NOT NULL,
    "familyName" TEXT NOT NULL,
    "originRegion" TEXT,
    "originCity" TEXT,
    "currentLocation" TEXT,
    "primaryPhone" TEXT,
    "secondaryPhone" TEXT,
    "email" TEXT,
    "preferredLanguage" TEXT,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "missing_person" (
    "id" TEXT NOT NULL,
    "caseNumber" TEXT NOT NULL,
    "caseType" "CaseType" NOT NULL DEFAULT 'MISSING',
    "status" "MissingStatus" NOT NULL DEFAULT 'ACTIVE',
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isVulnerable" BOOLEAN NOT NULL DEFAULT false,
    "fullName" TEXT NOT NULL,
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "gender" "Gender" NOT NULL,
    "dob" DATE,
    "estimatedAge" INTEGER,
    "nationality" TEXT,
    "languages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "heightCm" INTEGER,
    "weightKg" INTEGER,
    "eyeColor" TEXT,
    "hairColor" TEXT,
    "skinTone" TEXT,
    "clothing" TEXT,
    "physicalMarks" TEXT,
    "medicalConditions" TEXT,
    "description" TEXT,
    "lastSeenDate" TIMESTAMP(3) NOT NULL,
    "lastSeenPlace" TEXT NOT NULL,
    "lastSeenCity" TEXT,
    "lastSeenRegion" TEXT,
    "lastSeenCountry" TEXT,
    "lastSeenLat" DOUBLE PRECISION,
    "lastSeenLng" DOUBLE PRECISION,
    "reward" DECIMAL(12,2),
    "rewardCurrency" VARCHAR(3) NOT NULL DEFAULT 'ETB',
    "photoUrl" TEXT,
    "foundAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "deletedAt" TIMESTAMP(3),
    "reporterId" TEXT NOT NULL,
    "verifiedById" TEXT,
    "familyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "missing_person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "family_contact" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "relationship" "FamilyRelationship" NOT NULL,
    "phone" TEXT NOT NULL,
    "altPhone" TEXT,
    "email" TEXT,
    "address" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "consentToPublish" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "missingPersonId" TEXT,
    "familyId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_contact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "person_photo" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "caption" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "takenAt" DATE,
    "missingPersonId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "person_photo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sighting" (
    "id" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "city" TEXT,
    "region" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "seenAt" TIMESTAMP(3) NOT NULL,
    "description" TEXT NOT NULL,
    "photoUrl" TEXT,
    "reporterName" TEXT,
    "reporterPhone" TEXT,
    "status" "SightingStatus" NOT NULL DEFAULT 'PENDING',
    "missingPersonId" TEXT NOT NULL,
    "reporterId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sighting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "case_update" (
    "id" TEXT NOT NULL,
    "previousStatus" "MissingStatus",
    "newStatus" "MissingStatus" NOT NULL,
    "note" TEXT,
    "missingPersonId" TEXT NOT NULL,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "case_update_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "session_expiresAt_idx" ON "session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "account_providerId_accountId_key" ON "account"("providerId", "accountId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE INDEX "verification_expiresAt_idx" ON "verification"("expiresAt");

-- CreateIndex
CREATE INDEX "family_familyName_idx" ON "family"("familyName");

-- CreateIndex
CREATE INDEX "family_originRegion_originCity_idx" ON "family"("originRegion", "originCity");

-- CreateIndex
CREATE INDEX "family_primaryPhone_idx" ON "family"("primaryPhone");

-- CreateIndex
CREATE INDEX "family_createdById_idx" ON "family"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "missing_person_caseNumber_key" ON "missing_person"("caseNumber");

-- CreateIndex
CREATE INDEX "missing_person_status_createdAt_idx" ON "missing_person"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "missing_person_caseType_status_idx" ON "missing_person"("caseType", "status");

-- CreateIndex
CREATE INDEX "missing_person_fullName_idx" ON "missing_person"("fullName");

-- CreateIndex
CREATE INDEX "missing_person_lastSeenDate_idx" ON "missing_person"("lastSeenDate" DESC);

-- CreateIndex
CREATE INDEX "missing_person_lastSeenRegion_lastSeenCity_idx" ON "missing_person"("lastSeenRegion", "lastSeenCity");

-- CreateIndex
CREATE INDEX "missing_person_reporterId_idx" ON "missing_person"("reporterId");

-- CreateIndex
CREATE INDEX "missing_person_familyId_idx" ON "missing_person"("familyId");

-- CreateIndex
CREATE INDEX "missing_person_deletedAt_idx" ON "missing_person"("deletedAt");

-- CreateIndex
CREATE INDEX "family_contact_missingPersonId_idx" ON "family_contact"("missingPersonId");

-- CreateIndex
CREATE INDEX "family_contact_familyId_idx" ON "family_contact"("familyId");

-- CreateIndex
CREATE INDEX "family_contact_phone_idx" ON "family_contact"("phone");

-- CreateIndex
CREATE INDEX "person_photo_missingPersonId_isPrimary_idx" ON "person_photo"("missingPersonId", "isPrimary");

-- CreateIndex
CREATE INDEX "sighting_missingPersonId_seenAt_idx" ON "sighting"("missingPersonId", "seenAt" DESC);

-- CreateIndex
CREATE INDEX "sighting_status_idx" ON "sighting"("status");

-- CreateIndex
CREATE INDEX "sighting_reporterId_idx" ON "sighting"("reporterId");

-- CreateIndex
CREATE INDEX "case_update_missingPersonId_createdAt_idx" ON "case_update"("missingPersonId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "case_update_actorId_idx" ON "case_update"("actorId");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family" ADD CONSTRAINT "family_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person" ADD CONSTRAINT "missing_person_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person" ADD CONSTRAINT "missing_person_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "missing_person" ADD CONSTRAINT "missing_person_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "family"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_contact" ADD CONSTRAINT "family_contact_missingPersonId_fkey" FOREIGN KEY ("missingPersonId") REFERENCES "missing_person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "family_contact" ADD CONSTRAINT "family_contact_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "family"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "person_photo" ADD CONSTRAINT "person_photo_missingPersonId_fkey" FOREIGN KEY ("missingPersonId") REFERENCES "missing_person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sighting" ADD CONSTRAINT "sighting_missingPersonId_fkey" FOREIGN KEY ("missingPersonId") REFERENCES "missing_person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sighting" ADD CONSTRAINT "sighting_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "case_update" ADD CONSTRAINT "case_update_missingPersonId_fkey" FOREIGN KEY ("missingPersonId") REFERENCES "missing_person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "case_update" ADD CONSTRAINT "case_update_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
