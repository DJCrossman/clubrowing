import type { ViewerContext } from "@/domain/common/context";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import { hasCoxSeat, listSeats, seatSide } from "@/domain/crews/common/seating";
import type { EventIdInput } from "@/schemas";

// The caller's boat once crews are published; null before that, or when they
// aren't in a boat.
export async function getMyCrewQuery(
	{ eventId }: EventIdInput,
	{ db, athlete }: ViewerContext,
) {
	await findOnWaterSession({ db, eventId });
	if (!athlete) return null;
	const [crew, mySeat] = await Promise.all([
		db.event_crew.findUnique({
			where: { eventId },
			select: { publishedAt: true },
		}),
		db.crew_seat.findUnique({
			where: { eventId_athleteId: { eventId, athleteId: athlete.id } },
			select: {
				seat: true,
				crewBoat: {
					select: {
						boat: { select: { name: true, seats: true, rigging: true } },
						seats: {
							where: { athleteId: { not: null } },
							select: {
								seat: true,
								athlete: {
									select: {
										id: true,
										firstName: true,
										lastName: true,
										nickname: true,
									},
								},
							},
						},
					},
				},
			},
		}),
	]);
	if (!crew || !mySeat) return null;
	const { boat, seats } = mySeat.crewBoat;
	const hasCox = hasCoxSeat(boat.seats);
	const bySeat = new Map(seats.map(({ seat, athlete }) => [seat, athlete]));

	return {
		publishedAt: crew.publishedAt.toISOString(),
		boat: {
			name: boat.name,
			seatCount: Number(boat.seats),
			rigging: boat.rigging,
			hasCox,
		},
		seat: mySeat.seat,
		side: seatSide({ seat: mySeat.seat, rigging: boat.rigging }),
		crew: listSeats({ seatCount: Number(boat.seats), hasCox }).flatMap(
			(seat) => {
				const rower = bySeat.get(seat);
				if (!rower) return [];
				const name = rower.nickname || rower.firstName;
				return [
					{
						seat,
						side: seatSide({ seat, rigging: boat.rigging }),
						athleteId: rower.id,
						name: `${name} ${rower.lastName}`,
						initials:
							`${name.charAt(0)}${rower.lastName.charAt(0)}`.toUpperCase(),
						isMe: rower.id === athlete.id,
					},
				];
			},
		),
	};
}
