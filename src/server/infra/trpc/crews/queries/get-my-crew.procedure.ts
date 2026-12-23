import { getMyCrewQuery } from "@/domain/crews/queries/get-my-crew/get-my-crew.query";
import { eventIdInputSchema } from "@/schemas";
import { viewerProcedure } from "@/trpc/procedures/viewer.procedure";

export const getMyCrewProcedure = viewerProcedure
	.input(eventIdInputSchema)
	.query(({ ctx, input }) => getMyCrewQuery(input, ctx));
