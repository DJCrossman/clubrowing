import type { AdminContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import {
	notifyCrewChanges,
	readPublishedCrew,
	readSeatedCrew,
} from "@/domain/crews/common/crew-notifications";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import type { SetCrewBoats } from "@/schemas";

// Boats that stay keep their seats; a boat taken off empties its seats.
export async function setBoatsCommand(
	{ eventId, boatIds }: SetCrewBoats,
	{ db, services }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	const found = await db.boat.count({ where: { id: { in: boatIds } } });
	if (found !== boatIds.length) {
		throw new DomainError("BAD_REQUEST", "Boat not found");
	}
	const before = await readPublishedCrew({ db, eventId });
	await db.$transaction([
		db.crew_boat.deleteMany({ where: { eventId, boatId: { notIn: boatIds } } }),
		...boatIds.map((boatId, position) =>
			db.crew_boat.upsert({
				where: { eventId_boatId: { eventId, boatId } },
				create: { eventId, boatId, position },
				update: { position },
			}),
		),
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
