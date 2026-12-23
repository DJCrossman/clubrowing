import type { Context } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";

export type OnWaterSession = Awaited<ReturnType<typeof findOnWaterSession>>;

// Crews exist only for on-water sessions: a training whose workout is on the water.
export async function findOnWaterSession({
	db,
	eventId,
}: {
	db: Context["db"];
	eventId: string;
}) {
	const event = await db.event.findUnique({
		where: { id: eventId },
		select: {
			id: true,
			type: true,
			title: true,
			startAt: true,
			endAt: true,
			allDay: true,
			timezone: true,
			workout: { select: { activityType: true } },
		},
	});
	if (!event) {
		throw new DomainError("NOT_FOUND", "Event not found");
	}
	if (event.type !== "training" || event.workout?.activityType !== "water") {
		throw new DomainError(
			"BAD_REQUEST",
			"Crews are only for on-water sessions",
		);
	}
	return event;
}
