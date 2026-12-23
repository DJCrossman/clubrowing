-- CreateEnum
CREATE TYPE "RowingSide" AS ENUM ('port', 'starboard', 'either');

-- CreateEnum
CREATE TYPE "RowingRigging" AS ENUM ('sculling', 'sweep', 'either');

-- CreateEnum
CREATE TYPE "RowingPreferencePersonKind" AS ENUM ('with', 'avoid');

-- CreateTable
CREATE TABLE "crew_boat" (
    "id" TEXT NOT NULL DEFAULT generate_id('crew_boat_'::text),
    "eventId" TEXT NOT NULL,
    "boatId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crew_boat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crew_seat" (
    "id" TEXT NOT NULL DEFAULT generate_id('crew_seat_'::text),
    "crewBoatId" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "seat" INTEGER NOT NULL,
    "athleteId" TEXT,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "crew_seat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_crew" (
    "id" TEXT NOT NULL DEFAULT generate_id('evt_crew_'::text),
    "eventId" TEXT NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "event_crew_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rowing_preference" (
    "id" TEXT NOT NULL DEFAULT generate_id('row_pref_'::text),
    "athleteId" TEXT NOT NULL,
    "side" "RowingSide" NOT NULL DEFAULT 'either',
    "rigging" "RowingRigging" NOT NULL DEFAULT 'either',
    "willingToCox" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rowing_preference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rowing_preference_person" (
    "id" TEXT NOT NULL DEFAULT generate_id('row_pref_person_'::text),
    "athleteId" TEXT NOT NULL,
    "otherAthleteId" TEXT NOT NULL,
    "kind" "RowingPreferencePersonKind" NOT NULL,

    CONSTRAINT "rowing_preference_person_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "crew_boat_eventId_boatId_key" ON "crew_boat"("eventId", "boatId");

-- CreateIndex
CREATE UNIQUE INDEX "crew_seat_crewBoatId_seat_key" ON "crew_seat"("crewBoatId", "seat");

-- CreateIndex
CREATE UNIQUE INDEX "crew_seat_eventId_athleteId_key" ON "crew_seat"("eventId", "athleteId");

-- CreateIndex
CREATE UNIQUE INDEX "event_crew_eventId_key" ON "event_crew"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "rowing_preference_athleteId_key" ON "rowing_preference"("athleteId");

-- CreateIndex
CREATE UNIQUE INDEX "rowing_preference_person_athleteId_otherAthleteId_key" ON "rowing_preference_person"("athleteId", "otherAthleteId");

-- AddForeignKey
ALTER TABLE "crew_boat" ADD CONSTRAINT "crew_boat_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crew_boat" ADD CONSTRAINT "crew_boat_boatId_fkey" FOREIGN KEY ("boatId") REFERENCES "boat"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crew_seat" ADD CONSTRAINT "crew_seat_crewBoatId_fkey" FOREIGN KEY ("crewBoatId") REFERENCES "crew_boat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crew_seat" ADD CONSTRAINT "crew_seat_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "athlete"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_crew" ADD CONSTRAINT "event_crew_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "event"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rowing_preference" ADD CONSTRAINT "rowing_preference_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "athlete"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rowing_preference_person" ADD CONSTRAINT "rowing_preference_person_athleteId_fkey" FOREIGN KEY ("athleteId") REFERENCES "athlete"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rowing_preference_person" ADD CONSTRAINT "rowing_preference_person_otherAthleteId_fkey" FOREIGN KEY ("otherAthleteId") REFERENCES "athlete"("id") ON DELETE CASCADE ON UPDATE CASCADE;
