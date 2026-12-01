-- AlterTable
ALTER TABLE "workout_fragment" ADD COLUMN     "isOpen" BOOLEAN NOT NULL DEFAULT false;

-- Until now a missing rate was the only way to store an open rate, and the app
-- showed every missing rate as "Open". Keep those intervals open so nothing
-- members see changes; from here on a missing rate with "isOpen" false means
-- no rate was given.
--
-- Undo: no interval was open before this ran, so clearing the flag reverses it:
--   UPDATE "workout_fragment" SET "isOpen" = false;
UPDATE "workout_fragment" SET "isOpen" = true WHERE "rate" IS NULL;
