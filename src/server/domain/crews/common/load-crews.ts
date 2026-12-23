import type { Context } from "@/domain/common/context";
import { formatEventDate, formatEventTime } from "@/lib/schedule/event-labels";
import type { OnWaterSession } from "./on-water-session";
import {
	COX_SEAT,
	hasCoxSeat,
	isExperiencedRower,
	listSeats,
	seatSide,
} from "./seating";

// The coach's view of a session's crews. It carries no rowing preferences.
export async function loadCrews({
	db,
	event,
}: {
	db: Context["db"];
	event: OnWaterSession;
}) {
	const [crewBoats, rsvps, crew, boats] = await Promise.all([
		db.crew_boat.findMany({
			where: { eventId: event.id },
			orderBy: { position: "asc" },
			select: {
				id: true,
				boat: { select: { id: true, name: true, seats: true, rigging: true } },
				seats: { select: { seat: true, athleteId: true, isLocked: true } },
			},
		}),
		db.event_rsvp.findMany({
			where: { eventId: event.id, status: { in: ["yes", "maybe"] } },
			select: { athleteId: true, status: true },
		}),
		db.event_crew.findUnique({
			where: { eventId: event.id },
			select: { publishedAt: true },
		}),
		db.boat.findMany({
			orderBy: [{ seats: "desc" }, { name: "asc" }],
			select: { id: true, name: true, seats: true, rigging: true },
		}),
	]);
	const seatedIds = new Set(
		crewBoats.flatMap(({ seats }) =>
			seats.flatMap(({ athleteId }) => (athleteId ? [athleteId] : [])),
		),
	);
	const athletes = await db.athlete.findMany({
		where: {
			id: { in: [...seatedIds, ...rsvps.map(({ athleteId }) => athleteId)] },
		},
		select: {
			id: true,
			firstName: true,
			lastName: true,
			nickname: true,
			dateJoined: true,
		},
		orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
	});
	const now = new Date();
	const people = new Map(
		athletes.map((athlete) => {
			const name = athlete.nickname || athlete.firstName;
			return [
				athlete.id,
				{
					athleteId: athlete.id,
					name: `${name} ${athlete.lastName}`,
					initials:
						`${name.charAt(0)}${athlete.lastName.charAt(0)}`.toUpperCase(),
					isExperienced: isExperiencedRower({
						dateJoined: athlete.dateJoined,
						now,
					}),
				},
			];
		}),
	);
	const statusByAthlete = new Map(
		rsvps.map(({ athleteId, status }) => [athleteId, status]),
	);
	const notSeated = [...people.values()].flatMap((person) => {
		const rsvp = statusByAthlete.get(person.athleteId);
		if (!rsvp || seatedIds.has(person.athleteId)) return [];
		return [{ ...person, rsvp }];
	});
	const boatIdsInUse = new Set(crewBoats.map(({ boat }) => boat.id));

	return {
		event: {
			id: event.id,
			title: event.title,
			dateLabel: formatEventDate(event.startAt, event.timezone),
			timeLabel: formatEventTime(event),
		},
		publishedAt: crew?.publishedAt.toISOString() ?? null,
		boats: crewBoats.map(({ id, boat, seats }) => {
			const hasCox = hasCoxSeat(boat.seats);
			const bySeat = new Map(seats.map((seat) => [seat.seat, seat]));
			const crewSeats = listSeats({
				seatCount: Number(boat.seats),
				hasCox,
			}).map((seat) => {
				const row = bySeat.get(seat);
				const person = row?.athleteId ? people.get(row.athleteId) : undefined;
				return {
					seat,
					side: seatSide({ seat, rigging: boat.rigging }),
					athleteId: person?.athleteId ?? null,
					name: person?.name ?? null,
					initials: person?.initials ?? null,
					isExperienced: person?.isExperienced ?? false,
					isLocked: row?.isLocked ?? false,
				};
			});
			const rowing = crewSeats.filter(({ seat }) => seat !== COX_SEAT);
			return {
				crewBoatId: id,
				boatId: boat.id,
				name: boat.name,
				seatCount: Number(boat.seats),
				rigging: boat.rigging,
				hasCox,
				seats: crewSeats,
				warnings: {
					seatsEmpty: rowing.filter(({ athleteId }) => !athleteId).length,
					noExperienced:
						crewSeats.some(({ athleteId }) => athleteId) &&
						!crewSeats.some(({ isExperienced }) => isExperienced),
					noCox: hasCox && !bySeat.get(COX_SEAT)?.athleteId,
				},
			};
		}),
		notInBoat: [
			...notSeated.filter(({ rsvp }) => rsvp === "yes"),
			...notSeated.filter(({ rsvp }) => rsvp === "maybe"),
		],
		availableBoats: boats
			.filter(({ id }) => !boatIdsInUse.has(id))
			.map((boat) => ({
				boatId: boat.id,
				name: boat.name,
				seatCount: Number(boat.seats),
				rigging: boat.rigging,
				hasCox: hasCoxSeat(boat.seats),
			})),
	};
}
