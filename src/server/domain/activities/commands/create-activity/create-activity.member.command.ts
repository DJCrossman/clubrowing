import type { AuthenticatedContext } from "@/domain/common/context";
import type { CreateActivity } from "@/schemas";
import { createActivityCommand } from "./create-activity.command";

export async function createActivityMemberCommand(
	input: CreateActivity,
	{
		db,
		services,
		athlete,
	}: Pick<AuthenticatedContext, "db" | "services" | "athlete">,
) {
	return createActivityCommand(
		{ ...input, athleteId: athlete.id },
		{ db, services, athlete },
	);
}
