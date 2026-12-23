import { IconArrowUp, IconCloud } from "@tabler/icons-react";
import { DateTime } from "luxon";
import type { SessionWeather } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { getSkyCondition } from "../../utils/getSkyCondition";
import { SkyIcon } from "../SkyIcon/SkyIcon";

const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

interface EventCardWeatherProps {
	weather: SessionWeather;
	timezone: string;
}

export const EventCardWeather = ({
	weather,
	timezone,
}: EventCardWeatherProps) => (
	<>
		{weather.status === "later" && (
			<p className="flex items-center gap-1.5 rounded-lg border border-dashed px-2.5 py-2 text-sm text-muted-foreground md:w-55 md:shrink-0 md:border-0 md:p-0 md:text-[13px]">
				<IconCloud aria-hidden className="size-4 shrink-0" />
				Forecast from{" "}
				{DateTime.fromISO(weather.availableFrom, { zone: timezone }).toFormat(
					"ccc, LLL d",
					{ locale: "en-US" },
				)}
			</p>
		)}
		{weather.status === "forecast" && (
			<div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-background px-2.5 py-2 text-sm text-subtle-foreground md:w-55 md:shrink-0 md:flex-col md:items-start md:gap-0.5 md:bg-transparent md:p-0 md:text-[13px]">
				<span className="flex items-center gap-1.5">
					<SkyIcon weatherCode={weather.weatherCode} className="size-4.5" />
					<span className="font-semibold text-foreground tabular-nums md:text-[15px]">
						{Math.round(weather.temperature)}°
					</span>
					{getSkyCondition(weather.weatherCode).label}
				</span>
				<span
					className={cn(
						"flex items-center gap-1.5 tabular-nums",
						weather.isHighWind && "font-semibold text-warning",
					)}
				>
					<IconArrowUp
						aria-hidden
						className="size-4 shrink-0"
						style={{
							transform: `rotate(${(weather.windDirection + 180) % 360}deg)`,
						}}
					/>
					{Math.round(weather.windSpeed)} km/h{" "}
					{COMPASS_POINTS[Math.round(weather.windDirection / 45) % 8]}
					{(weather.isHighWind || weather.isThunderstorm) &&
						` · gusts ${Math.round(weather.windGusts)}`}
				</span>
			</div>
		)}
	</>
);
