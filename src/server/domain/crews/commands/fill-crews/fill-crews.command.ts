import type { AdminContext } from "@/domain/common/context";
import {
	notifyCrewChanges,
	readPublishedCrew,
	readSeatedCrew,
} from "@/domain/crews/common/crew-notifications";
import {
	fillCrews,
	type Rower,
	type TimesRowedTogether,
} from "@/domain/crews/common/fill-crews";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import { hasCoxSeat, isExperiencedRower } from "@/domain/crews/common/seating";
import type { EventIdInput } from "@/schemas";

// A past outing counts 1 when a published crew put two rowers in the same boat,
// and half when there is no crew for them but both logged a row against the
// session's workout.
const SAME_BOAT = 1;
const SAME_SESSION = 0.5;

// Re-seats the Going rowers in every unlocked seat. Preferences are read here
// and never leave the server: the result is the seats alone.
export async function fillCrewsCommand(
	{ eventId }: EventIdInput,
	{ db, services }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	const [crewBoats, going] = await Promise.all([
		db.crew_boat.findMany({
			where: { eventId },
			orderBy: { position: "asc" },
			select: {
				id: true,
				boat: { select: { seats: true, rigging: true } },
				seats: {
					where: { isLocked: true },
					select: { seat: true, athleteId: true },
				},
			},
		}),
		db.event_rsvp.findMany({
			where: { eventId, status: "yes" },
			select: { athleteId: true },
		}),
	]);
	const goingIds = going.map(({ athleteId }) => athleteId);
	const athleteIds = [
		...new Set([
			...goingIds,
			...crewBoats.flatMap(({ seats }) =>
				seats.flatMap(({ athleteId }) => (athleteId ? [athleteId] : [])),
			),
		]),
	];
	const [athletes, preferences, people, pastSeats, pastRows] =
		await Promise.all([
			db.athlete.findMany({
				where: { id: { in: athleteIds } },
				select: { id: true, dateJoined: true },
			}),
			db.rowing_preference.findMany({
				where: { athleteId: { in: athleteIds } },
				select: {
					athleteId: true,
					side: true,
					rigging: true,
					willingToCox: true,
				},
			}),
			db.rowing_preference_person.findMany({
				where: { athleteId: { in: athleteIds } },
				select: { athleteId: true, otherAthleteId: true, kind: true },
			}),
			db.crew_seat.findMany({
				where: {
					athleteId: { in: athleteIds },
					crewBoat: {
						event: { startAt: { lt: event.startAt }, crew: { isNot: null } },
					},
				},
				select: { athleteId: true, eventId: true, crewBoatId: true },
			}),
			db.activity.findMany({
				where: {
					athleteId: { in: athleteIds },
					type: "water",
					workout: { event: { startAt: { lt: event.startAt } } },
				},
				select: {
					athleteId: true,
					workout: { select: { event: { select: { id: true } } } },
				},
			}),
		]);

	const now = new Date();
	const preferenceByAthlete = new Map(
		preferences.map((preference) => [preference.athleteId, preference]),
	);
	const rowers = new Map(
		athletes.map((athlete): [string, Rower] => {
			const preference = preferenceByAthlete.get(athlete.id);
			const picks = people.filter(({ athleteId }) => athleteId === athlete.id);
			return [
				athlete.id,
				{
					athleteId: athlete.id,
					isExperienced: isExperiencedRower({
						dateJoined: athlete.dateJoined,
						now,
					}),
					side: preference?.side ?? "either",
					rigging: preference?.rigging ?? "either",
					willingToCox: preference?.willingToCox ?? false,
					rowWith: picks
						.filter(({ kind }) => kind === "with")
						.map(({ otherAthleteId }) => otherAthleteId),
					avoid: picks
						.filter(({ kind }) => kind === "avoid")
						.map(({ otherAthleteId }) => otherAthleteId),
				},
			];
		}),
	);

	const { seats } = fillCrews({
		boats: crewBoats.map(({ id, boat, seats: lockedSeats }) => ({
			crewBoatId: id,
			seatCount: Number(boat.seats),
			rigging: boat.rigging,
			hasCox: hasCoxSeat(boat.seats),
			lockedSeats: lockedSeats.map(({ seat, athleteId }) => ({
				seat,
				rower: (athleteId && rowers.get(athleteId)) || null,
			})),
		})),
		rowers: goingIds.flatMap((athleteId) => rowers.get(athleteId) ?? []),
		timesRowedTogether: countTimesRowedTogether({
			pastSeats: pastSeats.flatMap(({ athleteId, eventId, crewBoatId }) =>
				athleteId ? [{ athleteId, eventId, crewBoatId }] : [],
			),
			pastRows: pastRows.flatMap(({ athleteId, workout }) =>
				workout?.event ? [{ athleteId, eventId: workout.event.id }] : [],
			),
		}),
	});

	const before = await readPublishedCrew({ db, eventId });
	await db.$transaction([
		db.crew_seat.deleteMany({ where: { eventId, isLocked: false } }),
		db.crew_seat.createMany({
			data: seats.map((seat) => ({ ...seat, eventId })),
		}),
	]);
	if (before) {
		notifyCrewChanges({
			services,
			event,
			before,
			after: await readSeatedCrew({ db, eventId }),
		});
	}
	return loadCrews({ db, event });
}

function countTimesRowedTogether({
	pastSeats,
	pastRows,
}: {
	pastSeats: { athleteId: string; eventId: string; crewBoatId: string }[];
	pastRows: { athleteId: string; eventId: string }[];
}): TimesRowedTogether[] {
	const outings = new Map<
		string,
		Map<string, { crewBoatId: string | null; hasLoggedRow: boolean }>
	>();
	const outingOf = ({
		eventId,
		athleteId,
	}: {
		eventId: string;
		athleteId: string;
	}) => {
		const outing = outings.get(eventId) ?? new Map();
		outings.set(eventId, outing);
		const rower = outing.get(athleteId) ?? {
			crewBoatId: null,
			hasLoggedRow: false,
		};
		outing.set(athleteId, rower);
		return rower;
	};
	for (const { athleteId, eventId } of pastRows) {
		outingOf({ eventId, athleteId }).hasLoggedRow = true;
	}
	for (const { athleteId, eventId, crewBoatId } of pastSeats) {
		outingOf({ eventId, athleteId }).crewBoatId = crewBoatId;
	}

	const times = new Map<string, TimesRowedTogether>();
	for (const outing of outings.values()) {
		const rowers = [...outing.entries()];
		for (let i = 0; i < rowers.length; i++) {
			for (let j = i + 1; j < rowers.length; j++) {
				const [a, rowerA] = rowers[i];
				const [b, rowerB] = rowers[j];
				let weight = 0;
				if (rowerA.crewBoatId && rowerB.crewBoatId) {
					if (rowerA.crewBoatId === rowerB.crewBoatId) weight = SAME_BOAT;
				} else if (rowerA.hasLoggedRow && rowerB.hasLoggedRow) {
					weight = SAME_SESSION;
				}
				if (weight === 0) continue;
				const key = [a, b].sort().join("|");
				const pair = times.get(key) ?? { athleteIds: [a, b], times: 0 };
				pair.times += weight;
				times.set(key, pair);
			}
		}
	}
	return [...times.values()];
}
