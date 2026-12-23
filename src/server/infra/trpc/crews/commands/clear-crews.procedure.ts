import { clearCrewsCommand } from "@/domain/crews/commands/clear-crews/clear-crews.command";
import { eventIdInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const clearCrewsProcedure = adminProcedure
	.input(eventIdInputSchema)
	.mutation(({ ctx, input }) => clearCrewsCommand(input, ctx));
