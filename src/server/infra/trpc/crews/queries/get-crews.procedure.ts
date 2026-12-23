import { getCrewsQuery } from "@/domain/crews/queries/get-crews/get-crews.query";
import { eventIdInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const getCrewsProcedure = adminProcedure
	.input(eventIdInputSchema)
	.query(({ ctx, input }) => getCrewsQuery(input, ctx));
