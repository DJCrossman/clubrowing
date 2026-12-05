"use client";

import { DateTime } from "luxon";
import { useEffect } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from "@/components/ui/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { MetersTimeSeries } from "@/lib/trpc/types";
import { AnalyticsPeriodDays } from "@/schemas";

export const description = "An interactive area chart";

const chartConfig: Record<
	keyof Omit<MetersTimeSeries[number], "date"> | "meters",
	ChartConfig[string]
> = {
	meters: {
		label: "Meters",
	},
	boat: {
		label: "Boat",
		color: "var(--primary)",
	},
	erg: {
		label: "ERG",
		color: "var(--muted-foreground)",
	},
};

const timeRangeItems = {
	three_months: { label: "Last 3 months", short: "3m" },
	thirty_days: { label: "Last 30 days", short: "30d" },
	seven_days: { label: "Last 7 days", short: "7d" },
} as const;

const TIME_RANGES = ["three_months", "thirty_days", "seven_days"] as const;

interface IProps {
	data: MetersTimeSeries;
	scopeLabel?: string;
	timeRange: "three_months" | "thirty_days" | "seven_days";
	setTimeRange: (value: "three_months" | "thirty_days" | "seven_days") => void;
}

export function MetersTimeSeriesChart({
	data: chartData,
	scopeLabel,
	timeRange,
	setTimeRange,
}: IProps) {
	const isMobile = useIsMobile();

	useEffect(() => {
		if (isMobile) {
			setTimeRange("seven_days");
		}
	}, [isMobile, setTimeRange]);

	const since = DateTime.utc()
		.minus({ days: AnalyticsPeriodDays[timeRange] })
		.toISODate();
	const filteredData = chartData.filter((item) => item.date >= since);

	return (
		<Card className="@container/card gap-3.5 py-3.5 md:gap-5 md:pt-5 md:pb-4">
			<CardHeader className="px-3.5 md:px-6">
				<CardTitle>Total Meters</CardTitle>
				<CardDescription>
					<span className="hidden @[540px]/card:block">
						{scopeLabel
							? `${scopeLabel} · ${timeRangeItems[timeRange].label}`
							: `Total for the ${timeRangeItems[timeRange].label.toLowerCase()}`}
					</span>
					<span className="@[540px]/card:hidden">
						{scopeLabel ? `${scopeLabel} · ` : ""}
						{timeRangeItems[timeRange].label}
					</span>
				</CardDescription>
				<CardAction>
					<ToggleGroup
						value={[timeRange]}
						onValueChange={(values) => {
							const value = values[0];
							if (value) setTimeRange(value);
						}}
						variant="outline"
						className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
					>
						{TIME_RANGES.map((value) => (
							<ToggleGroupItem key={value} value={value}>
								{timeRangeItems[value].label}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
					<ToggleGroup
						value={[timeRange]}
						onValueChange={(values) => {
							const value = values[0];
							if (value) setTimeRange(value);
						}}
						variant="outline"
						size="sm"
						aria-label="Time range"
						className="@[767px]/card:hidden"
					>
						{TIME_RANGES.map((value) => (
							<ToggleGroupItem
								key={value}
								value={value}
								aria-label={timeRangeItems[value].label}
							>
								{timeRangeItems[value].short}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
				</CardAction>
			</CardHeader>
			<CardContent className="px-3.5 md:px-6">
				<ChartContainer
					config={chartConfig}
					className="aspect-auto h-[250px] w-full"
				>
					<AreaChart data={filteredData}>
						<CartesianGrid vertical={false} />
						<XAxis
							dataKey="date"
							tickLine={false}
							axisLine={false}
							tickMargin={8}
							minTickGap={32}
							tickFormatter={(value) => {
								const date = new Date(value);
								return date.toLocaleDateString("en-US", {
									month: "short",
									day: "numeric",
								});
							}}
						/>
						<ChartTooltip
							cursor={false}
							defaultIndex={isMobile ? -1 : 10}
							content={
								<ChartTooltipContent
									labelFormatter={(value) => {
										return new Date(value).toLocaleDateString("en-US", {
											month: "short",
											day: "numeric",
										});
									}}
									indicator="dot"
								/>
							}
						/>
						<Area
							dataKey="erg"
							type="natural"
							fill="var(--faint-foreground)"
							fillOpacity={0.45}
							stroke="var(--color-erg)"
							stackId="a"
						/>
						<Area
							dataKey="boat"
							type="natural"
							fill="var(--color-boat)"
							fillOpacity={0.35}
							stroke="var(--color-boat)"
							stackId="a"
						/>
					</AreaChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
}
