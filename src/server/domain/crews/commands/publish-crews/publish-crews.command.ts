import type { AdminContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import {
	notifyCrewChanges,
	readSeatedCrew,
} from "@/domain/crews/common/crew-notifications";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import type { EventIdInput } from "@/schemas";

// Shows the crews to their members and tells each seated member where they sit.
// Publishing again changes nothing: later seat changes notify on their own.
export async function publishCrewsCommand(
	{ eventId }: EventIdInput,
	{ db, services }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	const published = await db.event_crew.findUnique({
		where: { eventId },
		select: { id: true },
	});
	if (!published) {
		const seated = await readSeatedCrew({ db, eventId });
		if (seated.size === 0) {
			throw new DomainError(
				"BAD_REQUEST",
				"Put someone in a boat before publishing",
			);
		}
		await db.event_crew.create({ data: { eventId, publishedAt: new Date() } });
		notifyCrewChanges({ services, event, before: new Map(), after: seated });
	}
	return loadCrews({ db, event });
}
