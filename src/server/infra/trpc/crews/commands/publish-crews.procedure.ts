import { publishCrewsCommand } from "@/domain/crews/commands/publish-crews/publish-crews.command";
import { eventIdInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const publishCrewsProcedure = adminProcedure
	.input(eventIdInputSchema)
	.mutation(({ ctx, input }) => publishCrewsCommand(input, ctx));
