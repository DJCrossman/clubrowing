import { logErgMetersCommand } from "@/domain/ergs/commands/log-erg-meters/log-erg-meters.command";
import { logErgMetersSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const logErgMetersProcedure = adminProcedure
	.input(logErgMetersSchema)
	.mutation(({ ctx, input }) => logErgMetersCommand(input, ctx));
