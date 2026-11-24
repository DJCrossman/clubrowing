import { updateActivityAdminCommand } from "@/domain/activities/commands/update-activity/update-activity.admin.command";
import { updateActivitySchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const updateActivityAdminProcedure = adminProcedure
	.input(updateActivitySchema)
	.mutation(({ ctx, input }) => updateActivityAdminCommand(input, ctx));
