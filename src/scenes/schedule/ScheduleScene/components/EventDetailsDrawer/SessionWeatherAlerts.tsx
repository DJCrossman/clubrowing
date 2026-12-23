import { IconBolt, IconWind } from "@tabler/icons-react";
import { formatEventTime } from "@/lib/schedule/event-labels";
import type { SessionWeather } from "@/lib/trpc/types";

interface SessionWeatherAlertsProps {
	weather: SessionWeather;
	timezone: string;
}

export const SessionWeatherAlerts = ({
	weather,
	timezone,
}: SessionWeatherAlertsProps) => (
	<>
		{weather.status === "forecast" && weather.thunderstormHours && (
			<div
				role="note"
				className="flex gap-3 rounded-xl border border-destructive-border bg-destructive-tint p-3.5"
			>
				<IconBolt aria-hidden className="size-5.5 shrink-0 text-destructive" />
				<div className="flex flex-col gap-1">
					<span className="text-base font-semibold text-destructive">
						Thunderstorms forecast,{" "}
						{formatEventTime({
							startAt: weather.thunderstormHours.start,
							endAt: weather.thunderstormHours.end,
							allDay: false,
							timezone,
						})}
					</span>
					<span className="text-sm leading-5">
						Club rule: stay off the water until 30 minutes after the last
						thunder or lightning.
					</span>
				</div>
			</div>
		)}
		{weather.status === "forecast" && weather.isHighWind && (
			<div
				role="note"
				className="flex gap-3 rounded-xl border border-warning-border bg-warning-tint p-3.5"
			>
				<IconWind aria-hidden className="size-5.5 shrink-0 text-warning" />
				<div className="flex flex-col gap-1">
					<span className="text-base font-semibold text-warning">
						High wind:{" "}
						{Math.round(
							Math.max(...weather.hours.map(({ windSpeed }) => windSpeed)),
						)}{" "}
						km/h, gusts to{" "}
						{Math.round(
							Math.max(...weather.hours.map(({ windGusts }) => windGusts)),
						)}
					</span>
					<span className="text-sm leading-5">
						Over the club limit of 35 km/h, or gusts over 50 km/h.
					</span>
				</div>
			</div>
		)}
	</>
);
