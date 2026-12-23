import type { AdminContext } from "@/domain/common/context";
import { loadCrews } from "@/domain/crews/common/load-crews";
import { findOnWaterSession } from "@/domain/crews/common/on-water-session";
import type { EventIdInput } from "@/schemas";

export async function getCrewsQuery(
	{ eventId }: EventIdInput,
	{ db }: AdminContext,
) {
	const event = await findOnWaterSession({ db, eventId });
	return loadCrews({ db, event });
}
