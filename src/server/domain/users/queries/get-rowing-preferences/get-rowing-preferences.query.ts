import type { AuthenticatedContext } from "@/domain/common/context";

// The caller's own rowing preferences. Nobody else reads them, admins included.
export async function getRowingPreferencesQuery(
	_input: undefined,
	{ db, athlete }: Pick<AuthenticatedContext, "db" | "athlete">,
) {
	const [preference, people] = await Promise.all([
		db.rowing_preference.findUnique({
			where: { athleteId: athlete.id },
			select: { side: true, rigging: true, willingToCox: true },
		}),
		db.rowing_preference_person.findMany({
			where: { athleteId: athlete.id },
			select: {
				kind: true,
				otherAthlete: {
					select: { id: true, firstName: true, lastName: true, nickname: true },
				},
			},
			orderBy: [
				{ otherAthlete: { firstName: "asc" } },
				{ otherAthlete: { lastName: "asc" } },
			],
		}),
	]);
	const picked = people.map(({ kind, otherAthlete }) => {
		const name = otherAthlete.nickname || otherAthlete.firstName;
		return {
			kind,
			athleteId: otherAthlete.id,
			name: `${name} ${otherAthlete.lastName}`,
			initials:
				`${name.charAt(0)}${otherAthlete.lastName.charAt(0)}`.toUpperCase(),
		};
	});

	return {
		side: preference?.side ?? "either",
		rigging: preference?.rigging ?? "either",
		willingToCox: preference?.willingToCox ?? false,
		rowWith: picked
			.filter(({ kind }) => kind === "with")
			.map(({ kind, ...person }) => person),
		avoid: picked
			.filter(({ kind }) => kind === "avoid")
			.map(({ kind, ...person }) => person),
	};
}
