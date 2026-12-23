import { fillCrewsCommand } from "@/domain/crews/commands/fill-crews/fill-crews.command";
import { eventIdInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const fillCrewsProcedure = adminProcedure
	.input(eventIdInputSchema)
	.mutation(({ ctx, input }) => fillCrewsCommand(input, ctx));
