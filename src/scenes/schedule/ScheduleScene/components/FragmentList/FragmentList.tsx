"use client";

import { IconSparkles } from "@tabler/icons-react";
import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import {
	formatCompactDuration,
	formatCompactSplit,
	formatMeters,
} from "@/lib/formatters";
import { calculateTargetSplit } from "@/lib/formatters/calculateTargetSplit";
import { routes } from "@/lib/routes";
import type { AnalyticMetrics, WorkoutFragment } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import type { IntensityCategory } from "@/schemas";
import { getPrescribedRate } from "../../utils/getPrescribedRate";

type Recommendation = { relativeTo: "2K" | "6K"; relativeSplitMs: number };

const RECOMMENDED_SPLITS: Record<IntensityCategory, Recommendation> = {
	// Not from the coach: C1 never appears in her emails, so as the hardest category it sits 5 s under 2K pace.
	C1: { relativeTo: "2K", relativeSplitMs: -5_000 },
	// The coach's Week 5 email: "2x1k @2k target".
	C2: { relativeTo: "2K", relativeSplitMs: 0 },
	// The coach's notes from last season: "Free rate and 6k/20' -5" pace".
	C3: { relativeTo: "6K", relativeSplitMs: -5_000 },
	// The coach's Week 5 email: "4x5'@ 6k pace".
	C4: { relativeTo: "6K", relativeSplitMs: 0 },
	// The coach's steady state is 2k + 20–25 s (Week 3 email); her notes start C6 sessions at 2k+25 and C5 at 2k+20.
	C5: { relativeTo: "2K", relativeSplitMs: 20_000 },
	C6: { relativeTo: "2K", relativeSplitMs: 25_000 },
};

interface FragmentListProps {
	fragments: WorkoutFragment[];
	intensityCategory: IntensityCategory;
	analytics: Pick<AnalyticMetrics, "lastTwoKm" | "lastSixKm"> | null;
}

export const FragmentList = ({
	fragments,
	intensityCategory,
	analytics,
}: FragmentListProps) => {
	const headingId = useId();
	const [isShowingAll, setIsShowingAll] = useState(false);
	const recommendation = fragments.some(
		(fragment) => fragment.relativeSplitMs === null,
	)
		? RECOMMENDED_SPLITS[intensityCategory]
		: undefined;
	const tests = [
		{ name: "2K", distance: 2000, duration: analytics?.lastTwoKm?.duration },
		{ name: "6K", distance: 6000, duration: analytics?.lastSixKm?.duration },
	].filter(
		({ name }) =>
			name === recommendation?.relativeTo ||
			fragments.some((fragment) => fragment.relativeTo === name),
	);
	const missingTests = tests.filter(({ duration }) => !duration);
	const hasSplits = missingTests.length < tests.length;
	const recommendationNote =
		recommendation &&
		`Recommended for ${intensityCategory}: ${paceAgainstTest(recommendation)}.`;

	return (
		<div className="flex flex-col gap-1.5 border-t pt-2.5">
			<div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
				<h4 id={headingId} className="font-semibold">
					Intervals · {fragments.length}
				</h4>
				<span>{hasSplits ? "Your split /500m" : "Target"}</span>
			</div>
			<ol aria-labelledby={headingId}>
				{(fragments.length > 5 && !isShowingAll
					? fragments.slice(0, 4)
					: fragments
				).map((fragment, index) => {
					const target =
						fragment.relativeSplitMs === null ? recommendation : fragment;
					const test = tests.find(({ name }) => name === target?.relativeTo);
					const split = formatCompactSplit(
						calculateTargetSplit(
							test?.duration,
							test?.distance,
							target?.relativeSplitMs,
						),
						500,
					);

					return (
						<li
							key={fragment.id}
							className="flex min-h-[38px] items-center gap-2 border-t text-sm md:min-h-9"
						>
							{fragments.length > 1 && (
								<span className="w-4 text-xs tabular-nums text-muted-foreground">
									{index + 1}
								</span>
							)}
							<span className="min-w-0 flex-1 text-[15px] font-semibold md:text-sm">
								{[
									getPrescribedRate(fragment),
									fragment.distance
										? formatMeters(fragment.distance)
										: fragment.elapsedTime &&
											formatCompactDuration(fragment.elapsedTime),
								]
									.filter(Boolean)
									.join(" • ")}
							</span>
							<span className="flex flex-col items-end">
								<span className="flex items-center gap-2">
									{target?.relativeSplitMs != null && (
										<span
											className={cn(
												"text-[13px] tabular-nums",
												hasSplits ? "text-muted-foreground" : "font-semibold",
											)}
										>
											{`${target.relativeTo}${target.relativeSplitMs < 0 ? "−" : "+"}${Math.abs(target.relativeSplitMs) / 1000}"`}
										</span>
									)}
									{split && (
										<span
											className={cn(
												"w-14 text-right text-[15px] tabular-nums md:text-sm",
												fragment.relativeSplitMs === null
													? "text-muted-foreground"
													: "font-semibold",
											)}
										>
											{split}
										</span>
									)}
									{hasSplits && !split && (
										<span className="w-14 text-right text-muted-foreground">
											–
										</span>
									)}
								</span>
								{fragment.relativeSplitMs === null && (
									<Tooltip>
										<TooltipTrigger className="flex cursor-help items-center gap-0.5 whitespace-nowrap text-[10px] text-muted-foreground">
											<IconSparkles aria-hidden className="size-2.5" />
											No split set
										</TooltipTrigger>
										<TooltipContent>
											No split set by the coach. {recommendationNote}
										</TooltipContent>
									</Tooltip>
								)}
							</span>
						</li>
					);
				})}
			</ol>
			{fragments.length > 5 && (
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="w-full"
					aria-expanded={isShowingAll}
					onClick={() => setIsShowingAll(!isShowingAll)}
				>
					{isShowingAll
						? "Show fewer"
						: `Show all ${fragments.length} intervals`}
				</Button>
			)}
			{hasSplits && (
				<p className="text-xs text-muted-foreground">
					From your{" "}
					{tests
						.flatMap(({ name, distance, duration }) =>
							duration
								? [`${name} test (${formatCompactSplit(duration, distance)})`]
								: [],
						)
						.join(" and ")}
					.{recommendationNote && ` ${recommendationNote}`}
				</p>
			)}
			{analytics && missingTests.length > 0 && (
				<p className="text-xs text-muted-foreground">
					Log a {missingTests.map(({ name }) => name).join(" or ")} erg test to
					see {hasSplits ? "the rest" : "your own target splits"}.{" "}
					<Link
						href={routes.activities.create()}
						className="font-medium text-foreground hover:underline"
					>
						Add activity
					</Link>
				</p>
			)}
		</div>
	);
};

function paceAgainstTest({ relativeTo, relativeSplitMs }: Recommendation) {
	if (relativeSplitMs === 0) {
		return `your ${relativeTo} split`;
	}
	if (relativeSplitMs < 0) {
		return `${-relativeSplitMs / 1000}" faster than your ${relativeTo} split`;
	}
	return `${relativeSplitMs / 1000}" slower than your ${relativeTo} split`;
}
