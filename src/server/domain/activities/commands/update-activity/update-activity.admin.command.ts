import type { Context } from "@/domain/common/context";
import type { UpdateActivity } from "@/schemas";
import { updateActivityCommand } from "./update-activity.command";

export async function updateActivityAdminCommand(
	input: UpdateActivity,
	{ db }: Pick<Context, "db">,
) {
	// Hiding an activity from coaches is its owner's choice, so an admin's edit leaves it as it is.
	return updateActivityCommand({ ...input, isHidden: undefined }, { db });
}
