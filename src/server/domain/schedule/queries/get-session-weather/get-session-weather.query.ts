import type { ViewerContext } from "@/domain/common/context";
import { getViewerGroups } from "@/domain/groups/common";
import {
	eventInclude,
	mapToVisibleEventDtos,
} from "@/domain/schedule/common/map-to-event-dto";
import {
	getSessionWeather,
	type SessionWeather,
} from "@/domain/schedule/common/session-weather";
import type { GetSessionWeatherInput } from "@/schemas";

export async function getSessionWeatherQuery(
	input: GetSessionWeatherInput,
	ctx: ViewerContext,
): Promise<Record<string, SessionWeather>> {
	const rows = await ctx.db.event.findMany({
		where: {
			id: { in: input.eventIds },
			type: "training",
			allDay: false,
			workout: { activityType: "water" },
		},
		include: eventInclude,
	});
	if (rows.length === 0) {
		return {};
	}
	const sessions = await mapToVisibleEventDtos(
		ctx,
		rows,
		await getViewerGroups(ctx),
	);
	const hours = (await ctx.services.weather.getForecast()) ?? [];
	const now = new Date();
	return Object.fromEntries(
		sessions.flatMap((session) => {
			const weather = getSessionWeather({
				startAt: session.startAt,
				endAt: session.endAt,
				hours,
				now,
			});
			if (!weather) {
				return [];
			}
			return [[session.id, weather]];
		}),
	);
}
