"use client";

import { IconBrandStrava } from "@tabler/icons-react";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { DateTime } from "luxon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment } from "react";
import { DataTablePagination } from "@/components/data-table-pagination";
import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useCurrentUser } from "@/hooks/useAuth";
import type { TableState } from "@/hooks/useTable";
import { formatDurationAsTime } from "@/lib/formatters/formatDuration";
import { formatMeters } from "@/lib/formatters/formatMeters";
import { formatCompactSplit } from "@/lib/formatters/formatSplit";
import { routes } from "@/lib/routes";
import type { ActivitiesResult, Activity, Athletes } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { FilterChip } from "@/scenes/schedule/ScheduleScene/components";
import { ActivityType } from "@/schemas";
import { ActivityDayHeading } from "./ActivityDayHeading";
import { MemberFilter } from "./MemberFilter";

const activityTypeOptions = ["all", ...ActivityType] as const;

interface ActivityTableProps
	extends TableState<{
		type: (typeof ActivityType)[number];
		ergTest: "2k" | "6k";
	}> {
	data: ActivitiesResult;
	athletes?: Athletes;
	athleteIds?: string[];
	onOpenActivity?: (activity: Activity) => void;
}

export function ActivityTable({
	data,
	athletes,
	athleteIds,
	onOpenActivity,
	pagination,
	filters,
	onPaginationChange,
	onFiltersChange,
}: ActivityTableProps) {
	const router = useRouter();
	const { isAdmin } = useCurrentUser();

	const { type, ergTest } = filters;

	const table = useReactTable({
		data: data.data,
		columns: [],
		state: { pagination },
		manualPagination: true,
		pageCount: data.totalPages,
		onPaginationChange,
		getCoreRowModel: getCoreRowModel(),
	});

	const activitiesByDay = new Map<string, Activity[]>();
	for (const activity of data.data) {
		const day =
			DateTime.fromISO(activity.startDate).toISODate() ?? activity.startDate;
		activitiesByDay.set(day, [...(activitiesByDay.get(day) ?? []), activity]);
	}

	return (
		<div className="w-full flex-col justify-start gap-6">
			<div className="flex flex-col gap-3 px-4 pb-5 md:flex-row md:items-center md:justify-between md:px-4 md:pt-0 md:pb-4 lg:px-6">
				<div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-2">
					<div className="flex shrink-0 flex-wrap gap-1.5 overflow-x-auto md:flex-nowrap md:gap-2">
						{activityTypeOptions.map((option) => (
							<FilterChip
								key={option}
								isActive={!ergTest && (type ?? "all") === option}
								className="max-md:px-2.5"
								onClick={() =>
									onFiltersChange({
										type: ActivityType.find(
											(activityType) => activityType === option,
										),
										ergTest: undefined,
									})
								}
							>
								{option === "all"
									? "All"
									: option === "water"
										? "Water"
										: "Erg"}
							</FilterChip>
						))}
						{(["2k", "6k"] as const).map((option) => (
							<FilterChip
								key={option}
								isActive={ergTest === option}
								className="max-md:px-2.5"
								onClick={() =>
									onFiltersChange({ ergTest: option, type: undefined })
								}
							>
								{option.toUpperCase()}
							</FilterChip>
						))}
						{isAdmin && (
							<MemberFilter
								athletes={athletes ?? []}
								athleteIds={athleteIds ?? []}
								onChange={(nextIds) => {
									router.replace(
										nextIds.length
											? `${routes.activities.list()}?athleteIds=${nextIds.join(",")}`
											: routes.activities.list(),
									);
									onPaginationChange((prev) => ({ ...prev, pageIndex: 0 }));
								}}
							/>
						)}
					</div>
				</div>
			</div>
			<div className="px-4 lg:px-6">
				<div className="flex flex-col gap-4 md:gap-0 md:overflow-hidden md:rounded-xl md:border md:bg-card md:text-card-foreground">
					<ul className="flex flex-col gap-5 md:hidden">
						{data.data.length === 0 && (
							<li className="p-4 text-center text-sm text-muted-foreground">
								No results.
							</li>
						)}
						{[...activitiesByDay].map(([day, activities]) => {
							return (
								<li key={day} className="flex flex-col gap-2">
									<ActivityDayHeading day={day} />
									<ul className="flex flex-col gap-2">
										{activities.map((activity) => (
											<li key={activity.id}>
												<Link
													href={`${routes.activities.view(activity.id)}${athleteIds?.length ? `&athleteIds=${athleteIds.join(",")}` : ""}`}
													onNavigate={() => onOpenActivity?.(activity)}
													className="flex items-center gap-3 rounded-xl border bg-card p-3.5 text-card-foreground hover:bg-muted"
												>
													<span
														className={cn(
															"flex size-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
															activity.type === "water"
																? "bg-muted text-foreground"
																: "bg-erg-tint text-erg",
														)}
													>
														{activity.type === "water" ? "H2O" : "ERG"}
													</span>
													<span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 leading-tight">
														<span className="max-w-full basis-full truncate text-[15px] font-semibold">
															{activity.name}
														</span>
														<span className="basis-full truncate text-[13px] text-muted-foreground">
															{[
																activity.type === "water" ? "Water" : "Erg",
																activity.type === "water" &&
																	activity.boat?.name,
																activity.distance > 0 &&
																	`${formatCompactSplit(activity.elapsedTime, activity.distance)} /500m`,
																activity.type === "erg" &&
																	typeof activity.conceptTwoData
																		?.stroke_rate === "number" &&
																	`${Math.round(activity.conceptTwoData.stroke_rate)} spm`,
															]
																.filter(Boolean)
																.join(" · ")}
														</span>
														{isAdmin && (
															<span className="min-w-0 truncate text-[13px] text-muted-foreground">
																{activity.athlete.firstName}{" "}
																{activity.athlete.lastName}
															</span>
														)}
														{activity.type === "erg" &&
															activity.conceptTwoData && (
																<span
																	title="Concept2"
																	className="shrink-0 text-[11px] leading-none font-bold text-muted-foreground"
																>
																	C2
																</span>
															)}
														{activity.isStrava && (
															<IconBrandStrava
																role="img"
																aria-label="Strava"
																className="size-4 shrink-0 text-muted-foreground"
															/>
														)}
													</span>
													<span className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
														<span className="text-[15px] font-semibold whitespace-nowrap">
															{formatMeters(activity.distance)}
														</span>
														<span className="text-xs text-muted-foreground">
															{formatDurationAsTime(activity.elapsedTime)}
														</span>
													</span>
												</Link>
											</li>
										))}
									</ul>
								</li>
							);
						})}
					</ul>
					<div className="max-md:hidden">
						<Table className={isAdmin ? "min-w-240" : "min-w-215"}>
							<TableHeader>
								<TableRow className="hover:bg-transparent">
									<TableHead>Activity</TableHead>
									{isAdmin && <TableHead>Athlete</TableHead>}
									<TableHead>Type · Boat</TableHead>
									<TableHead className="text-right">Split</TableHead>
									<TableHead className="text-right">Rate</TableHead>
									<TableHead className="text-right">Distance</TableHead>
									<TableHead className="text-right">Time</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{data.data.length === 0 && (
									<TableRow className="hover:bg-transparent">
										<TableCell
											colSpan={isAdmin ? 7 : 6}
											className="h-24 text-center text-muted-foreground"
										>
											No results.
										</TableCell>
									</TableRow>
								)}
								{[...activitiesByDay].map(([day, activities]) => (
									<Fragment key={day}>
										<TableRow className="bg-background hover:bg-background">
											<TableCell colSpan={isAdmin ? 7 : 6} className="h-auto">
												<ActivityDayHeading day={day} />
											</TableCell>
										</TableRow>
										{activities.map((activity) => (
											<TableRow
												key={activity.id}
												className="relative tabular-nums"
											>
												<TableCell>
													<div className="flex items-center gap-2.5">
														<span
															aria-hidden="true"
															className={cn(
																"flex size-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold",
																activity.type === "water"
																	? "bg-muted text-foreground"
																	: "bg-erg-tint text-erg",
															)}
														>
															{activity.type === "water" ? "H2O" : "ERG"}
														</span>
														<Link
															href={`${routes.activities.view(activity.id)}${athleteIds?.length ? `&athleteIds=${athleteIds.join(",")}` : ""}`}
															onNavigate={() => onOpenActivity?.(activity)}
															className="truncate font-semibold outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
														>
															{activity.name}
														</Link>
														{activity.type === "erg" &&
															activity.conceptTwoData && (
																<Badge variant="outline" className="shrink-0">
																	Concept2
																</Badge>
															)}
														{activity.isStrava && (
															<Badge variant="outline" className="shrink-0">
																Strava
															</Badge>
														)}
													</div>
												</TableCell>
												{isAdmin && (
													<TableCell className="text-subtle-foreground">
														{activity.athlete.firstName}{" "}
														{activity.athlete.lastName}
													</TableCell>
												)}
												<TableCell className="text-muted-foreground">
													{[
														activity.type === "water" ? "Water" : "Erg",
														activity.type === "water" && activity.boat?.name,
													]
														.filter(Boolean)
														.join(" · ")}
												</TableCell>
												<TableCell className="text-right text-subtle-foreground">
													{activity.distance > 0
														? `${formatCompactSplit(activity.elapsedTime, activity.distance)} /500m`
														: "—"}
												</TableCell>
												<TableCell className="text-right text-subtle-foreground">
													{activity.type === "erg" &&
													typeof activity.conceptTwoData?.stroke_rate ===
														"number"
														? `${Math.round(activity.conceptTwoData.stroke_rate)} spm`
														: "—"}
												</TableCell>
												<TableCell className="text-right font-semibold">
													{formatMeters(activity.distance)}
												</TableCell>
												<TableCell className="text-right text-subtle-foreground">
													{formatDurationAsTime(activity.elapsedTime)}
												</TableCell>
											</TableRow>
										))}
									</Fragment>
								))}
							</TableBody>
						</Table>
					</div>
					<div className="flex items-center gap-6 md:border-t md:py-2.5 md:pr-3 md:pl-4">
						<div className="flex-1 text-[13px] whitespace-nowrap text-muted-foreground max-md:hidden">
							{data.totalCount}{" "}
							{data.totalCount === 1 ? "activity" : "activities"}
						</div>
						<DataTablePagination table={table} />
					</div>
				</div>
			</div>
		</div>
	);
}
