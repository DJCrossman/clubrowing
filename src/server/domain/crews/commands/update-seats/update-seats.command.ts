import type { AdminContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import {
	notifyCrewChanges,
	readPublishedCrew,
	readSeatedCrew,
} from "@/domain/crews/common/crew-notifications";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import { hasCoxSeat, listSeats } from "@/domain/crews/common/seating";
import type { UpdateCrewSeats } from "@/schemas";

// Sets the listed seats as given: a drag, a swap, an emptied seat or a lock. A
// rower moved here from a seat that isn't listed leaves it empty.
export async function updateSeatsCommand(
	{ eventId, seats }: UpdateCrewSeats,
	{ db, services }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	const crewBoats = await db.crew_boat.findMany({
		where: { eventId },
		select: { id: true, boat: { select: { seats: true } } },
	});
	const seatsByBoat = new Map(
		crewBoats.map(({ id, boat }) => [
			id,
			listSeats({
				seatCount: Number(boat.seats),
				hasCox: hasCoxSeat(boat.seats),
			}),
		]),
	);
	if (
		!seats.every(({ crewBoatId, seat }) =>
			seatsByBoat.get(crewBoatId)?.includes(seat),
		)
	) {
		throw new DomainError("BAD_REQUEST", "Seat not found");
	}
	const athleteIds = seats.flatMap(({ athleteId }) =>
		athleteId ? [athleteId] : [],
	);
	const found = await db.athlete.count({ where: { id: { in: athleteIds } } });
	if (found !== athleteIds.length) {
		throw new DomainError("BAD_REQUEST", "Member not found");
	}

	const before = await readPublishedCrew({ db, eventId });
	await db.$transaction([
		db.crew_seat.updateMany({
			where: { eventId, athleteId: { in: athleteIds } },
			data: { athleteId: null },
		}),
		db.crew_seat.deleteMany({
			where: {
				OR: seats.map(({ crewBoatId, seat }) => ({ crewBoatId, seat })),
			},
		}),
		db.crew_seat.createMany({
			data: seats
				.filter(({ athleteId, isLocked }) => athleteId || isLocked)
				.map((seat) => ({ ...seat, eventId })),
		}),
		db.crew_seat.deleteMany({
			where: { eventId, athleteId: null, isLocked: false },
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
