import type { AuthenticatedContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import { getRowingPreferencesQuery } from "@/domain/users/queries/get-rowing-preferences/get-rowing-preferences.query";
import type { SetRowingPreferences } from "@/schemas";

export async function setRowingPreferencesCommand(
	{ side, rigging, willingToCox, rowWith, avoid }: SetRowingPreferences,
	{ db, athlete }: AuthenticatedContext,
) {
	const others = [...rowWith, ...avoid];
	if (others.includes(athlete.id)) {
		throw new DomainError("BAD_REQUEST", "You can't pick yourself");
	}
	const found = await db.athlete.count({ where: { id: { in: others } } });
	if (found !== others.length) {
		throw new DomainError("BAD_REQUEST", "Member not found");
	}
	await db.$transaction([
		db.rowing_preference.upsert({
			where: { athleteId: athlete.id },
			create: { athleteId: athlete.id, side, rigging, willingToCox },
			update: { side, rigging, willingToCox },
		}),
		db.rowing_preference_person.deleteMany({
			where: { athleteId: athlete.id },
		}),
		db.rowing_preference_person.createMany({
			data: others.map((otherAthleteId) => ({
				athleteId: athlete.id,
				otherAthleteId,
				kind: rowWith.includes(otherAthleteId) ? "with" : "avoid",
			})),
		}),
	]);
	return getRowingPreferencesQuery(undefined, { db, athlete });
}
