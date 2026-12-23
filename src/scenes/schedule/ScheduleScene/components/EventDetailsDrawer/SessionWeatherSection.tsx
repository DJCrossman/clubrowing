import { IconArrowUp, IconCloud } from "@tabler/icons-react";
import { DateTime } from "luxon";
import { SectionLabel } from "@/components/drawer-details";
import type { SessionWeather } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { getSkyCondition } from "../../utils/getSkyCondition";
import { SkyIcon } from "../SkyIcon/SkyIcon";

const COMPASS_DIRECTIONS = [
	"north",
	"northeast",
	"east",
	"southeast",
	"south",
	"southwest",
	"west",
	"northwest",
];

interface SessionWeatherSectionProps {
	weather: SessionWeather;
	timezone: string;
	timeLabel: string;
}

export const SessionWeatherSection = ({
	weather,
	timezone,
	timeLabel,
}: SessionWeatherSectionProps) => (
	<section className="space-y-3">
		<SectionLabel>Weather</SectionLabel>
		{weather.status === "later" && (
			<div className="flex gap-3 rounded-xl border border-dashed border-faint-foreground p-3.5">
				<IconCloud
					aria-hidden
					className="size-5.5 shrink-0 text-muted-foreground"
				/>
				<div className="flex flex-col gap-1">
					<span className="text-[15px] font-semibold">
						Forecast not available yet
					</span>
					<span className="text-sm leading-5 text-muted-foreground">
						It shows up a week before the session, from{" "}
						{DateTime.fromISO(weather.availableFrom, {
							zone: timezone,
						}).toFormat("cccc, LLLL d", { locale: "en-US" })}
						.
					</span>
				</div>
			</div>
		)}
		{weather.status === "forecast" && (
			<div className="flex flex-col gap-3.5 rounded-xl border p-3.5">
				<div className="flex items-center gap-3">
					<SkyIcon weatherCode={weather.weatherCode} className="size-9" />
					<span className="text-[34px] font-bold tracking-[-0.5px] tabular-nums">
						{Math.round(weather.temperature)}°
					</span>
					<span className="flex flex-col">
						<span className="text-base font-semibold">
							{getSkyCondition(weather.weatherCode).label}
						</span>
						<span className="text-[13px] text-muted-foreground">
							{timeLabel}
						</span>
					</span>
				</div>
				<dl className="grid grid-cols-3 gap-2">
					<div className="flex flex-col gap-0.5">
						<dt className="text-xs text-muted-foreground">Wind</dt>
						<dd
							className={cn(
								"flex items-center gap-1 text-[15px] font-semibold tabular-nums",
								weather.isHighWind && "text-warning",
							)}
						>
							<IconArrowUp
								aria-hidden
								className="size-4 shrink-0"
								style={{
									transform: `rotate(${(weather.windDirection + 180) % 360}deg)`,
								}}
							/>
							{Math.round(weather.windSpeed)} km/h
						</dd>
						<dd className="text-xs text-muted-foreground">
							from the{" "}
							{COMPASS_DIRECTIONS[Math.round(weather.windDirection / 45) % 8]}
						</dd>
					</div>
					<div className="flex flex-col gap-0.5">
						<dt className="text-xs text-muted-foreground">Gusts</dt>
						<dd
							className={cn(
								"text-[15px] font-semibold tabular-nums",
								weather.isHighWind && "text-warning",
							)}
						>
							{Math.round(weather.windGusts)} km/h
						</dd>
					</div>
					<div className="flex flex-col gap-0.5">
						<dt className="text-xs text-muted-foreground">Rain</dt>
						<dd className="text-[15px] font-semibold tabular-nums">
							{Math.round(weather.precipitationProbability)}%
						</dd>
					</div>
				</dl>
				<ol aria-label="Hour by hour" className="flex flex-col border-t">
					{weather.hours.map((hour) => (
						<li
							key={hour.time}
							className="flex min-h-10 items-center gap-2.5 border-b tabular-nums"
						>
							<span className="w-12 text-[13px] text-muted-foreground">
								{DateTime.fromISO(hour.time, { zone: timezone }).toFormat(
									"h a",
									{ locale: "en-US" },
								)}
							</span>
							<span className="w-9 text-[15px] font-semibold">
								{Math.round(hour.temperature)}°
							</span>
							<span
								role="img"
								aria-label={getSkyCondition(hour.weatherCode).label}
								title={getSkyCondition(hour.weatherCode).label}
								className="flex size-6 items-center justify-center"
							>
								<SkyIcon
									weatherCode={hour.weatherCode}
									className="size-5 text-subtle-foreground"
								/>
							</span>
							<span
								className={cn(
									"min-w-0 flex-1 text-right text-sm text-subtle-foreground",
									hour.isHighWind && "font-semibold text-warning",
								)}
							>
								{Math.round(hour.windSpeed)} km/h · gusts{" "}
								{Math.round(hour.windGusts)}
							</span>
						</li>
					))}
				</ol>
				<span className="text-xs text-muted-foreground">
					Forecast for Wascana Lake ·{" "}
					<a
						href="https://open-meteo.com/"
						target="_blank"
						rel="noreferrer"
						className="text-subtle-foreground underline underline-offset-3"
					>
						Open-Meteo.com
					</a>
				</span>
			</div>
		)}
	</section>
);
