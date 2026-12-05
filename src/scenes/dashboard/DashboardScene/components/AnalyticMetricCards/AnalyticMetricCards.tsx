import {
	Activity,
	Clock,
	Flame,
	Navigation,
	TrendingDown,
	TrendingUp,
	Watch,
} from "lucide-react";
import { DateTime } from "luxon";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
} from "@/components/ui/card";
import {
	formatCompactDuration,
	formatCompactSplit,
	formatDuration,
	formatMeters,
	formatPercent,
} from "@/lib/formatters";
import type { AnalyticMetrics } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";

export interface IProps {
	data: AnalyticMetrics;
}

export function AnalyticMetricCards({ data }: IProps) {
	const isIndoorSeason = useMemo(() => {
		const month = DateTime.now().month;
		return month >= 10 || month <= 4;
	}, []);

	return (
		<div className="grid grid-cols-2 gap-3 max-md:*:data-[slot=card]:gap-2 max-md:*:data-[slot=card]:py-3.5 max-md:**:data-[slot=card-header]:px-3.5 max-md:**:data-[slot=card-content]:px-3.5 max-md:**:data-[slot=card-footer]:px-3.5 max-md:**:data-[slot=card-description]:text-xs md:gap-4 @xl/main:grid-cols-4">
			<Card className="@container/card flex-1 min-w-[calc(50%-0.375rem)] @xl/main:min-w-[calc(25%-0.75rem)]">
				<CardHeader>
					<CardDescription>Active Streak</CardDescription>
					<CardAction>
						<div className="flex items-center gap-1.5">
							<Flame className="size-4 text-red-400" />
						</div>
					</CardAction>
				</CardHeader>
				<CardContent className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
					{data.activeStreak.currentStreak}{" "}
					{data.activeStreak.currentStreak === 1 ? "week" : "weeks"}
				</CardContent>
				<CardFooter className="flex-col items-start gap-2 text-sm">
					<div className="grid w-full grid-cols-7 gap-1 sm:gap-1.5">
						{data.activeStreak.weekDays.map((day) => {
							const date = DateTime.fromISO(day.date);
							return (
								<div
									key={day.date}
									className="flex flex-col items-center gap-1"
								>
									<div className="hidden text-xs font-medium text-muted-foreground sm:block">
										{date.toFormat("ccc")}
									</div>
									<div className="text-xs font-medium text-muted-foreground sm:hidden">
										{date.toFormat("ccccc")}
									</div>
									<div
										className={cn(
											"size-4 rounded-sm flex items-center justify-center text-[10px] font-semibold",
											day.hasActivity
												? "bg-red-400/20 text-red-600 dark:text-red-400"
												: "bg-muted text-muted-foreground",
										)}
									>
										{day.hasActivity ? (
											<Flame className="size-3" />
										) : (
											<span>{date.day}</span>
										)}
									</div>
								</div>
							);
						})}
					</div>
				</CardFooter>
			</Card>
			<Card className="@container/card">
				<CardHeader>
					<CardDescription>Total Distance</CardDescription>
					<CardAction>
						<TrendingBadge change={data.totalMeters.change} />
					</CardAction>
				</CardHeader>
				<CardContent className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
					{formatMeters(data.totalMeters.amount)}
				</CardContent>
				<CardFooter className="flex-col items-start gap-1.5 text-sm">
					<div className="text-muted-foreground flex items-center gap-1.5">
						<Navigation className="size-4" />
						<span>This week</span>
					</div>
				</CardFooter>
			</Card>
			{isIndoorSeason && data.lastTwoKm && (
				<Card className="@container/card flex-1 min-w-[calc(50%-0.375rem)] @xl/main:min-w-[calc(25%-0.75rem)]">
					<CardHeader>
						<CardDescription>Last 2K</CardDescription>
						<CardAction>
							<TrendingBadge change={data.lastTwoKm.change} />
						</CardAction>
					</CardHeader>
					<CardContent className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
						<div className="text-muted-foreground">
							{formatCompactSplit(data.lastTwoKm.duration, 2000)}
							<span className="text-xs"> /500m</span>
						</div>
						<div className="text-sm font-bold">
							{formatCompactDuration(data.lastTwoKm.duration)}
						</div>
					</CardContent>
					<CardFooter className="flex-col items-start gap-1.5 text-sm">
						<div className="text-muted-foreground flex items-center gap-1.5">
							<Watch className="size-4" />
							<span>
								{DateTime.fromISO(data.lastTwoKm.date).toFormat("MMM d, yyyy")}
							</span>
						</div>
					</CardFooter>
				</Card>
			)}
			{!(isIndoorSeason && data.lastTwoKm) && (
				<Card className="@container/card flex-1 min-w-[calc(50%-0.375rem)] @xl/main:min-w-[calc(25%-0.75rem)]">
					<CardHeader>
						<CardDescription>Total Activities</CardDescription>
						<CardAction>
							<TrendingBadge change={data.totalActivities.change} />
						</CardAction>
					</CardHeader>
					<CardContent className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
						{data.totalActivities.amount}
					</CardContent>
					<CardFooter className="flex-col items-start gap-1.5 text-sm">
						<div className="text-muted-foreground flex items-center gap-1.5">
							<Activity className="size-4" />
							<span>This week</span>
						</div>
					</CardFooter>
				</Card>
			)}
			<Card className="@container/card flex-1 min-w-[calc(50%-0.375rem)] @xl/main:min-w-[calc(25%-0.75rem)]">
				<CardHeader>
					<CardDescription>Total Duration</CardDescription>
					<CardAction>
						<TrendingBadge change={data.totalDuration.change} />
					</CardAction>
				</CardHeader>
				<CardContent className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
					{formatDuration(data.totalDuration.amount)}
				</CardContent>
				<CardFooter className="flex-col items-start gap-1.5 text-sm">
					<div className="text-muted-foreground flex items-center gap-1.5">
						<Clock className="size-4" />
						<span>This week</span>
					</div>
				</CardFooter>
			</Card>
		</div>
	);
}

const TrendingBadge = ({ change }: { change: number }) => {
	if (change > 0) {
		return (
			<Badge variant="outline">
				<TrendingUp className="size-3.5" />
				{formatPercent(change)}
			</Badge>
		);
	}
	if (change < 0) {
		return (
			<Badge variant="outline">
				<TrendingDown className="size-3.5" />
				{formatPercent(change)}
			</Badge>
		);
	}
	return <Badge variant="outline">{formatPercent(change)}</Badge>;
};
