-- CreateEnum
CREATE TYPE "ErgLogEntryKind" AS ENUM ('meters', 'service');

-- CreateEnum
CREATE TYPE "ErgServiceType" AS ENUM ('cleaned', 'chainOiled', 'partsReplaced', 'repaired', 'inspected', 'other');

-- CreateTable
CREATE TABLE "erg_log_entry" (
    "id" TEXT NOT NULL DEFAULT generate_id('erg_log_'::text),
    "ergId" TEXT NOT NULL,
    "kind" "ErgLogEntryKind" NOT NULL,
    "date" DATE NOT NULL,
    "meters" INTEGER,
    "serviceType" "ErgServiceType",
    "note" TEXT,
    "costCents" INTEGER,
    "loggedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "erg_log_entry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "erg_log_entry_ergId_date_idx" ON "erg_log_entry"("ergId", "date");

-- AddForeignKey
ALTER TABLE "erg_log_entry" ADD CONSTRAINT "erg_log_entry_ergId_fkey" FOREIGN KEY ("ergId") REFERENCES "erg"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "erg_log_entry" ADD CONSTRAINT "erg_log_entry_loggedById_fkey" FOREIGN KEY ("loggedById") REFERENCES "athlete"("id") ON DELETE SET NULL ON UPDATE CASCADE;

