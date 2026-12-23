import type { AdminContext } from "@/domain/common/context";
import {
	notifyCrewChanges,
	readPublishedCrew,
	readSeatedCrew,
} from "@/domain/crews/common/crew-notifications";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import type { EventIdInput } from "@/schemas";

// Empties every unlocked seat; locked seats stay as they are.
export async function clearCrewsCommand(
	{ eventId }: EventIdInput,
	{ db, services }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	const before = await readPublishedCrew({ db, eventId });
	await db.crew_seat.deleteMany({ where: { eventId, isLocked: false } });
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
