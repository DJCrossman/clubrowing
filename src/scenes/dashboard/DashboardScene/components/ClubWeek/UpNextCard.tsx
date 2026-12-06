import { IconBarbell, IconMapPin } from "@tabler/icons-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/lib/routes";
import { formatEventDay } from "@/lib/schedule/event-labels";
import type { ScheduleEvent } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { RsvpButtons } from "@/scenes/schedule/ScheduleScene/components/RsvpButtons/RsvpButtons";
import type { RsvpStatus } from "@/schemas";
import { ClubWeekCard } from "./ClubWeekCard";
import { EVENT_TYPE_DOT } from "./eventTypeDot";

const LATER_COUNT = 3;

interface UpNextCardProps {
	events: ScheduleEvent[] | undefined;
	today: string;
	scheduleHref: string;
	onRsvp: (eventId: string, status: RsvpStatus) => Promise<RsvpStatus | null>;
}

export const UpNextCard = ({
	events,
	today,
	scheduleHref,
	onRsvp,
}: UpNextCardProps) => (
	<ClubWeekCard
		title="Up next"
		action={
			<Button variant="outline" render={<Link href={scheduleHref} />}>
				Full schedule
			</Button>
		}
	>
		<UpNextEvents events={events} today={today} onRsvp={onRsvp} />
	</ClubWeekCard>
);

const UpNextEvents = ({
	events,
	today,
	onRsvp,
}: Omit<UpNextCardProps, "scheduleHref">) => {
	if (!events) {
		return <Skeleton className="h-24 w-full" />;
	}
	const [next, ...later] = events;
	if (!next) {
		return <p className="text-sm text-muted-foreground">Nothing coming up.</p>;
	}
	return (
		<>
			<div className="flex flex-col gap-1">
				<Link
					href={routes.schedule.view({ id: next.id })}
					className="-mx-1.5 -my-1 flex flex-col gap-1 rounded-lg px-1.5 py-1 hover:bg-muted"
				>
					<span className="flex items-center gap-1.5 text-[13px] text-muted-foreground md:text-xs">
						<span
							className={cn("size-1.5 rounded-full", EVENT_TYPE_DOT[next.type])}
						/>
						{next.typeLabel} · {formatEventDay(next.date, today)} ·{" "}
						{next.timeLabel}
					</span>
					<span className="text-[17px] font-semibold tracking-tight">
						{next.title}
					</span>
					{(next.location || next.workout) && (
						<span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground md:text-xs">
							{next.location && (
								<span className="flex items-center gap-1">
									<IconMapPin className="size-3.5" />
									{next.location}
								</span>
							)}
							{next.workout && (
								<span className="flex items-center gap-1 text-foreground/80">
									<IconBarbell className="size-3.5" />
									{next.workout.description
										.split(";")
										.map((part) => part.trim())
										.filter(Boolean)
										.join(" · ")}
								</span>
							)}
						</span>
					)}
				</Link>
				{next.canRsvp && next.type !== "volunteer" && (
					<div className="mt-1">
						<RsvpButtons
							key={next.id}
							eventId={next.id}
							status={next.myRsvp}
							showLabels
							onRsvp={onRsvp}
						/>
					</div>
				)}
			</div>
			{later.length > 0 && (
				<ul className="flex flex-col border-t">
					{later.slice(0, LATER_COUNT).map((event) => (
						<li key={event.id} className="border-b">
							<Link
								href={routes.schedule.view({ id: event.id })}
								className="-mx-1.5 flex min-h-9 items-center gap-2.5 rounded-lg px-1.5 hover:bg-muted md:min-h-8"
							>
								<span
									className={cn(
										"size-1.5 shrink-0 rounded-full",
										EVENT_TYPE_DOT[event.type],
									)}
								/>
								<span className="min-w-0 flex-1 truncate text-sm md:text-[13px]">
									{event.title}
								</span>
								<span className="text-[13px] whitespace-nowrap text-muted-foreground md:text-xs">
									{formatEventDay(event.date, today, "short")} ·{" "}
									{event.timeLabel}
								</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</>
	);
};
