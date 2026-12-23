import { getSessionWeatherQuery } from "@/domain/schedule/queries/get-session-weather/get-session-weather.query";
import { getSessionWeatherInputSchema } from "@/schemas";
import { viewerProcedure } from "@/trpc/procedures/viewer.procedure";

export const getSessionWeatherProcedure = viewerProcedure
	.input(getSessionWeatherInputSchema)
	.query(({ ctx, input }) => getSessionWeatherQuery(input, ctx));
