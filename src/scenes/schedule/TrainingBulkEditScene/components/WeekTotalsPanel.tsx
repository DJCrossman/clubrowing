"use client";

import type { DateTime } from "luxon";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatActivityType, formatDistance } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import {
	IntensityCategories,
	type IntensityCategory,
	type WorkoutActivityType,
	WorkoutActivityTypes,
} from "@/schemas";
import { intensityColorMap } from "../../ScheduleScene/utils/intensityColorMap";
import { toPercent, type WeekTotals } from "../utils/computeWeekTotals";

interface WeekTotalsPanelProps {
	totals: WeekTotals;
	weekStart: DateTime;
}

export function WeekTotalsPanel({ totals, weekStart }: WeekTotalsPanelProps) {
	const { total } = totals;

	return (
		<aside
			aria-label="Week totals"
			className="flex w-full shrink-0 flex-col gap-4 xl:w-80 xl:min-h-0 xl:overflow-y-auto"
		>
			<Card className="gap-3 md:py-4">
				<CardHeader className="md:px-4.5">
					<CardTitle className="text-sm text-muted-foreground">
						Weekly volume
					</CardTitle>
				</CardHeader>
				<CardContent className="md:px-4.5">
					<dl className="grid grid-cols-3 gap-2">
						<Stat label="Hours" value={formatHours(total.minutes)} />
						<Stat label="Distance" value={formatDistance(total.meters)} />
						<Stat label="Sessions" value={String(totals.sessionCount)} />
					</dl>
				</CardContent>
			</Card>

			<Card className="gap-3 md:py-4">
				<CardHeader className="md:px-4.5">
					<CardTitle className="text-sm text-muted-foreground">
						Weekly training
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3 md:px-4.5">
					<StackedBar
						label="Minutes by mode"
						segments={WorkoutActivityTypes.map((mode) => ({
							key: mode,
							percent: toPercent(totals.byMode[mode].minutes, total.minutes),
							className: modeBarColor[mode],
						}))}
					/>
					<ul className="space-y-1.5">
						{WorkoutActivityTypes.map((mode) => (
							<SplitRow
								key={mode}
								label={formatActivityType(mode)}
								swatch={modeBarColor[mode]}
								minutes={totals.byMode[mode].minutes}
								meters={totals.byMode[mode].meters}
								percent={toPercent(totals.byMode[mode].minutes, total.minutes)}
							/>
						))}
					</ul>
					<div className="flex items-center justify-between border-t pt-2 text-sm">
						<span className="text-muted-foreground">Total</span>
						<span className="tabular-nums">
							{total.minutes} min · {formatHours(total.minutes)} h
						</span>
					</div>
				</CardContent>
			</Card>

			<Card className="gap-3 md:py-4">
				<CardHeader className="md:px-4.5">
					<CardTitle className="text-sm text-muted-foreground">
						Session composition
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3 md:px-4.5">
					<StackedBar
						label="Minutes by zone"
						segments={COMPOSITION_ZONES.map((zone) => ({
							key: zone,
							percent: toPercent(
								totals.byZone[zone].minutes,
								totals.composedMinutes,
							),
							className: zoneBarColor[zone],
						}))}
					/>
					<ul className="space-y-1.5">
						{COMPOSITION_ZONES.map((zone) => (
							<SplitRow
								key={zone}
								label={zone}
								labelClassName={cn(
									"rounded-[5px] px-1.5 py-0.5 text-xs font-semibold",
									intensityColorMap[zone],
								)}
								minutes={totals.byZone[zone].minutes}
								meters={totals.byZone[zone].meters}
								percent={toPercent(
									totals.byZone[zone].minutes,
									totals.composedMinutes,
								)}
							/>
						))}
					</ul>
					<div className="space-y-1 border-t pt-2 text-sm">
						<div className="flex items-center justify-between">
							<span className="text-muted-foreground">Total in zone</span>
							<span className="tabular-nums">{totals.composedMinutes} min</span>
						</div>
						<div className="flex items-center justify-between">
							<span className="text-muted-foreground">Low intensity (C6)</span>
							<span className="tabular-nums">
								{toPercent(
									totals.byZone.C6.minutes,
									totals.composedMinutes,
								).toFixed(1)}
								%
							</span>
						</div>
					</div>
				</CardContent>
			</Card>

			<Card className="gap-3 md:py-4">
				<CardHeader className="md:px-4.5">
					<CardTitle className="text-sm text-muted-foreground">
						Daily volume
					</CardTitle>
				</CardHeader>
				<CardContent className="md:px-4.5">
					<ul className="grid grid-cols-7 gap-1">
						{totals.byDay.map((day, index) => (
							<li
								key={weekStart.plus({ days: index }).toISODate()}
								className="flex flex-col items-center gap-0.5 rounded-sm bg-muted px-0.5 py-2 tabular-nums"
							>
								<span className="text-[11px] uppercase text-muted-foreground">
									{weekStart.plus({ days: index }).toFormat("ccc")}
								</span>
								<span className="text-xs font-semibold">
									{day.minutes ? formatHours(day.minutes) : "—"}
								</span>
								<span className="min-h-3.5 text-[11px] text-muted-foreground">
									{day.meters ? formatDistance(day.meters) : ""}
								</span>
							</li>
						))}
					</ul>
				</CardContent>
			</Card>
		</aside>
	);
}

function Stat({ label, value }: { label: string; value: string }) {
	return (
		<div>
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd className="mt-0.5 text-xl font-semibold tabular-nums">{value}</dd>
		</div>
	);
}

function StackedBar({
	label,
	segments,
}: {
	label: string;
	segments: { key: string; percent: number; className: string }[];
}) {
	const visible = segments.filter((segment) => segment.percent > 0);
	return (
		<div
			role="img"
			aria-label={label}
			className="flex h-2 w-full gap-0.5 overflow-hidden rounded-[4px] bg-muted"
		>
			{visible.map((segment) => (
				<div
					key={segment.key}
					className={segment.className}
					style={{ flexGrow: segment.percent }}
				/>
			))}
		</div>
	);
}

function SplitRow({
	label,
	labelClassName,
	swatch,
	minutes,
	meters,
	percent,
}: {
	label: string;
	labelClassName?: string;
	swatch?: string;
	minutes: number;
	meters: number;
	percent: number;
}) {
	return (
		<li className="flex items-center justify-between gap-2 text-sm">
			<span className="flex items-center gap-2">
				{swatch && (
					<span aria-hidden className={cn("h-2 w-2 rounded-full", swatch)} />
				)}
				<span className={labelClassName}>{label}</span>
			</span>
			<span className="flex items-center gap-2 tabular-nums text-muted-foreground">
				<span>{minutes ? `${minutes}m` : "—"}</span>
				<span>{meters ? formatDistance(meters) : ""}</span>
				<span className="w-10 text-right">
					{percent ? `${percent.toFixed(0)}%` : ""}
				</span>
			</span>
		</li>
	);
}

function formatHours(minutes: number) {
	if (!minutes) return "0:00";
	const hours = Math.floor(minutes / 60);
	const remainder = Math.round(minutes % 60);
	return `${hours}:${String(remainder).padStart(2, "0")}`;
}

// Easiest first, matching the order the coach reads across their sheet.
const COMPOSITION_ZONES = [...IntensityCategories].reverse();

const modeBarColor = {
	water: "bg-zinc-200",
	erg: "bg-zinc-400",
	crossTrain: "bg-zinc-500",
	strength: "bg-zinc-600",
} satisfies Record<WorkoutActivityType, string>;

const zoneBarColor = {
	C1: "bg-intensity-100",
	C2: "bg-intensity-200",
	C3: "bg-intensity-300",
	C4: "bg-intensity-400",
	C5: "bg-intensity-500",
	C6: "bg-intensity-600",
} satisfies Record<IntensityCategory, string>;
