import type { Context, ViewerContext } from "@/domain/common/context";
import { seatName } from "@/lib/crews/crew-labels";
import { createLogger } from "@/lib/logger";
import {
	NOTIFICATION_SCOPE_SCHEDULE,
	type PushMessage,
} from "@/lib/notifications";
import { routes } from "@/lib/routes";
import { type SeatSide, seatSide } from "./seating";

type SeatPlace = {
	boatId: string;
	boatName: string;
	rigging: string;
	seatCount: number;
	seat: number;
};

export type SeatedCrew = Map<string, SeatPlace>;

const SIDE_LABELS: Record<SeatSide, string> = {
	port: "Port",
	starboard: "Starboard",
};

const logger = createLogger("crews.notify");

export async function readSeatedCrew({
	db,
	eventId,
}: {
	db: Context["db"];
	eventId: string;
}): Promise<SeatedCrew> {
	const seats = await db.crew_seat.findMany({
		where: { eventId, athleteId: { not: null } },
		select: {
			athleteId: true,
			seat: true,
			crewBoat: {
				select: {
					boat: {
						select: { id: true, name: true, rigging: true, seats: true },
					},
				},
			},
		},
	});
	const seated: SeatedCrew = new Map();
	for (const { athleteId, seat, crewBoat } of seats) {
		if (!athleteId) continue;
		seated.set(athleteId, {
			boatId: crewBoat.boat.id,
			boatName: crewBoat.boat.name,
			rigging: crewBoat.boat.rigging,
			seatCount: Number(crewBoat.boat.seats),
			seat,
		});
	}
	return seated;
}

// Who sits where as members last heard it; null while the crews are a draft.
export async function readPublishedCrew({
	db,
	eventId,
}: {
	db: Context["db"];
	eventId: string;
}) {
	const crew = await db.event_crew.findUnique({
		where: { eventId },
		select: { id: true },
	});
	if (!crew) return null;
	return readSeatedCrew({ db, eventId });
}

// Tells each member whose seat changed, once the response is flushed, so a save
// never waits on push delivery. Every push for a session shares one tag, so a
// newer one replaces the last on the device.
export function notifyCrewChanges({
	services,
	event,
	before,
	after,
}: {
	services: Pick<ViewerContext["services"], "push" | "taskManager">;
	event: { id: string; title: string };
	before: SeatedCrew;
	after: SeatedCrew;
}) {
	const base = {
		title: `Your boat for ${event.title}`,
		url: routes.schedule.view({ id: event.id }),
		tag: `crew-${event.id}`,
		scope: NOTIFICATION_SCOPE_SCHEDULE,
	};
	const pushes: { athleteId: string; message: PushMessage }[] = [];
	for (const [athleteId, place] of after) {
		const previous = before.get(athleteId);
		if (previous?.boatId === place.boatId && previous.seat === place.seat) {
			continue;
		}
		pushes.push({ athleteId, message: { ...base, body: describeSeat(place) } });
	}
	for (const athleteId of before.keys()) {
		if (after.has(athleteId)) continue;
		pushes.push({
			athleteId,
			message: { ...base, body: "You're no longer in a boat" },
		});
	}
	if (pushes.length === 0) return;
	services.taskManager.runAfterResponse(async () => {
		for (const { athleteId, message } of pushes) {
			try {
				await services.push.sendPush([athleteId], message);
			} catch (error) {
				logger.error("crew push failed", {
					eventId: event.id,
					error: error instanceof Error ? error.message : String(error),
				});
			}
		}
	});
}

function describeSeat({ boatName, rigging, seatCount, seat }: SeatPlace) {
	const name = seatName({ seat, seatCount });
	const side = seatSide({ seat, rigging });
	if (!side) return `${boatName} · ${name}`;
	return `${boatName} · ${name} · ${SIDE_LABELS[side]}`;
}
