import { setBoatsCommand } from "@/domain/crews/commands/set-boats/set-boats.command";
import { setCrewBoatsSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const setBoatsProcedure = adminProcedure
	.input(setCrewBoatsSchema)
	.mutation(({ ctx, input }) => setBoatsCommand(input, ctx));
