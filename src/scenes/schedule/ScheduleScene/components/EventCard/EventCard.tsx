import {
	IconBarbell,
	IconBell,
	IconBolt,
	IconDotsVertical,
	IconEye,
	IconMapPin,
	IconUsersGroup,
	IconWind,
} from "@tabler/icons-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getMapsSearchUrl } from "@/lib/maps";
import type { ScheduleEvent, SessionWeather } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import type { RsvpStatus } from "@/schemas";
import { EventTypeBadge } from "../EventTypeBadge/EventTypeBadge";
import { RsvpButtons } from "../RsvpButtons/RsvpButtons";
import { VolunteerSignup } from "../VolunteerSignup/VolunteerSignup";
import { EventCardWeather } from "./EventCardWeather";

interface EventCardProps {
	event: ScheduleEvent;
	weather: SessionWeather | null;
	isAdmin: boolean;
	viewHref: string;
	onRsvp: (eventId: string, status: RsvpStatus) => Promise<RsvpStatus | null>;
	onNudge: (event: ScheduleEvent) => void;
}

export const EventCard = ({
	event,
	weather,
	isAdmin,
	viewHref,
	onRsvp,
	onNudge,
}: EventCardProps) => (
	<div
		className={cn(
			"flex flex-col gap-2.5 rounded-xl border bg-card p-3.5 md:flex-row md:items-center md:gap-4 md:py-3",
			weather?.status === "forecast" &&
				weather.isHighWind &&
				"border-warning-border",
			weather?.status === "forecast" &&
				weather.isThunderstorm &&
				"border-destructive-border",
		)}
	>
		<div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:gap-4">
			<span className="shrink-0 text-sm font-medium text-muted-foreground tabular-nums md:w-32 md:pt-0.5">
				{event.timeLabel}
			</span>
			<div className="flex min-w-0 flex-col gap-1">
				<div className="flex flex-wrap items-center gap-2">
					<Link
						href={viewHref}
						scroll={false}
						className="text-base font-semibold underline decoration-faint-foreground underline-offset-3 md:text-[15px]"
					>
						{event.title}
					</Link>
					<EventTypeBadge type={event.type} label={event.typeLabel} />
					{weather?.status === "forecast" && weather.isThunderstorm && (
						<Badge className="border-destructive-border bg-destructive-tint text-destructive">
							<IconBolt />
							Thunderstorms
						</Badge>
					)}
					{weather?.status === "forecast" && weather.isHighWind && (
						<Badge className="border-warning-border bg-warning-tint text-warning">
							<IconWind />
							High wind
						</Badge>
					)}
				</div>
				<div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground md:text-[13px]">
					{event.workout && (
						<span className="flex items-center gap-1.5">
							<IconBarbell className="size-4 shrink-0" />
							{event.workout.description
								.split(";")
								.map((part) => part.trim())
								.filter(Boolean)
								.join(" · ")}
						</span>
					)}
					{event.location && (
						<a
							href={getMapsSearchUrl(event.location)}
							target="_blank"
							rel="noreferrer"
							className="flex items-center gap-1.5 underline decoration-faint-foreground underline-offset-3 hover:text-foreground"
						>
							<IconMapPin className="size-4 shrink-0" />
							{event.location}
						</a>
					)}
					<span className="flex items-center gap-1.5">
						<IconUsersGroup className="size-4 shrink-0" />
						{event.groupLabel}
					</span>
				</div>
			</div>
		</div>
		{weather && (
			<EventCardWeather weather={weather} timezone={event.timezone} />
		)}
		<div className="flex items-center gap-4">
			{event.volunteer ? (
				<VolunteerSignup
					key={`${event.volunteer.filled}:${event.volunteer.signedUp}`}
					eventId={event.id}
					filled={event.volunteer.filled}
					spots={event.volunteer.spots}
					signedUp={event.volunteer.signedUp}
					canSignUp={event.canRsvp}
					onRsvp={onRsvp}
				/>
			) : (
				event.canRsvp && (
					<RsvpButtons
						key={event.myRsvp ?? "none"}
						eventId={event.id}
						status={event.myRsvp}
						onRsvp={onRsvp}
					/>
				)
			)}
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="ghost"
							size="icon"
							aria-label="Event actions"
							className="ml-auto md:size-control-sm"
						/>
					}
				>
					<IconDotsVertical />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end">
					<DropdownMenuItem render={<Link href={viewHref} scroll={false} />}>
						<IconEye />
						View details
					</DropdownMenuItem>
					{isAdmin && (
						<DropdownMenuItem onClick={() => onNudge(event)}>
							<IconBell />
							Nudge athletes
						</DropdownMenuItem>
					)}
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	</div>
);
