import { createActivityMemberCommand } from "@/domain/activities/commands/create-activity/create-activity.member.command";
import { createActivitySchema } from "@/schemas";
import { protectedProcedure } from "@/trpc/procedures/protected.procedure";

export const createActivityProcedure = protectedProcedure
	.input(createActivitySchema)
	.mutation(({ ctx, input }) => createActivityMemberCommand(input, ctx));
