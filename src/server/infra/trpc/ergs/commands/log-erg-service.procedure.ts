import { logErgServiceCommand } from "@/domain/ergs/commands/log-erg-service/log-erg-service.command";
import { logErgServiceSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const logErgServiceProcedure = adminProcedure
	.input(logErgServiceSchema)
	.mutation(({ ctx, input }) => logErgServiceCommand(input, ctx));
