import { DateTime } from "luxon";
import type React from "react";
import type { ScheduleDay } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";

interface DayRowProps {
	day: ScheduleDay;
	children: React.ReactNode;
}

export const DayRow = ({ day, children }: DayRowProps) => {
	const date = DateTime.fromISO(day.date);
	return (
		<section
			aria-label={date.toFormat("cccc, LLLL d", { locale: "en-US" })}
			className={cn(
				"flex gap-4 border-b py-4 last:border-b-0 md:border-t md:border-b-0",
				day.events.length > 0 && "max-md:flex-col max-md:gap-2",
			)}
		>
			<div className="flex w-20 shrink-0 items-center gap-2 md:w-16 md:flex-col md:gap-1">
				<span
					className={cn(
						"w-8 text-xs font-medium text-muted-foreground uppercase md:w-auto md:font-semibold md:tracking-[0.4px]",
						day.isToday && "md:text-foreground",
					)}
				>
					{date.toFormat("ccc", { locale: "en-US" })}
				</span>
				<span
					className={cn(
						"flex size-9 items-center justify-center rounded-full text-lg font-semibold",
						day.isToday && "bg-primary text-primary-foreground",
					)}
				>
					{date.day}
				</span>
				{day.isToday && (
					<span className="hidden text-xs font-semibold md:block">Today</span>
				)}
			</div>
			<div className="flex min-w-0 flex-1 flex-col gap-2">
				{day.events.length > 0 && children}
				{day.events.length === 0 && (
					<p className="py-2 text-[15px] text-muted-foreground md:text-sm">
						Nothing scheduled
					</p>
				)}
			</div>
		</section>
	);
};
