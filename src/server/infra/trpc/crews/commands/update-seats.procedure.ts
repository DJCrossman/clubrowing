import { updateSeatsCommand } from "@/domain/crews/commands/update-seats/update-seats.command";
import { updateCrewSeatsSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const updateSeatsProcedure = adminProcedure
	.input(updateCrewSeatsSchema)
	.mutation(({ ctx, input }) => updateSeatsCommand(input, ctx));
