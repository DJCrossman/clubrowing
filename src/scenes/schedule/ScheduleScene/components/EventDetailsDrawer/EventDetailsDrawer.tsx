"use client";

import {
	IconCalendarEvent,
	IconMapPin,
	IconPencil,
	IconPlus,
	IconSailboat2,
	IconShare3,
	IconTrash,
	IconUsersGroup,
} from "@tabler/icons-react";
import type React from "react";
import { useState } from "react";
import { ShareToChatDialog } from "@/components/chat/share-to-chat-dialog";
import { SectionLabel } from "@/components/drawer-details";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import type { ChatTarget } from "@/lib/chat/targets";
import {
	formatActivityType,
	formatDuration,
	formatMeters,
} from "@/lib/formatters";
import { getMapsSearchUrl } from "@/lib/maps";
import { routes } from "@/lib/routes";
import { formatEventDate } from "@/lib/schedule/event-labels";
import type {
	AnalyticMetrics,
	EventResponses,
	MyCrew,
	ScheduleEvent,
	SessionWeather,
} from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import type { CreateEvent } from "@/schemas";
import { intensityColorMap } from "../../utils/intensityColorMap";
import { EventDetailsForm } from "../EventDetailsForm/EventDetailsForm";
import { EventResponsesList } from "../EventResponsesList/EventResponsesList";
import { EventTypeBadge } from "../EventTypeBadge/EventTypeBadge";
import { EventWorkoutForm } from "../EventWorkoutForm/EventWorkoutForm";
import { FragmentList } from "../FragmentList/FragmentList";
import { MyCrewCard } from "../MyCrewCard/MyCrewCard";
import {
	NotifyToggle,
	notifyAthletesLabel,
} from "../NotifyToggle/NotifyToggle";
import type { ReadWorkoutDescription } from "../WorkoutFields/WorkoutFields";
import { EventDetailsDrawerSkeleton } from "./EventDetailsDrawerSkeleton";
import { SessionWeatherAlerts } from "./SessionWeatherAlerts";
import { SessionWeatherSection } from "./SessionWeatherSection";

interface EventDetailsDrawerProps {
	event: ScheduleEvent | null;
	weather: SessionWeather | null;
	responses: EventResponses | null;
	analytics: Pick<AnalyticMetrics, "lastTwoKm" | "lastSixKm"> | null;
	/** The viewer's boat, once the session's crews are published. */
	myCrew: MyCrew | null;
	/** The crew builder, for an on-water session an admin can build crews for. */
	crewsHref: string | null;
	isAdmin: boolean;
	isLoading?: boolean;
	/** Athletes a change would reach; the notify checkbox shows only when set. */
	notifyCount?: number;
	isSharing: boolean;
	shareTargets: ChatTarget[];
	isLoadingShareTargets: boolean;
	isReadingWorkoutDescription: boolean;
	onReadWorkoutDescription: ReadWorkoutDescription;
	onClose: () => void;
	onSubmit: (input: CreateEvent, options: { notify: boolean }) => Promise<void>;
	onDelete: (eventId: string, options: { notify: boolean }) => Promise<void>;
	onSharingChange: (isSharing: boolean) => void;
	onShare: (share: { target: ChatTarget; text: string }) => Promise<string>;
}

export const EventDetailsDrawer = ({
	event,
	weather,
	responses,
	analytics,
	myCrew,
	crewsHref,
	isAdmin,
	isLoading = false,
	notifyCount = 0,
	isSharing,
	shareTargets,
	isLoadingShareTargets,
	isReadingWorkoutDescription,
	onReadWorkoutDescription,
	onClose,
	onSubmit,
	onDelete,
	onSharingChange,
	onShare,
}: EventDetailsDrawerProps) => {
	const [editing, setEditing] = useState<"details" | "workout" | null>(null);
	const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);
	const [notify, setNotify] = useState(true);

	if (!event && !isLoading) {
		return null;
	}

	const workout = event?.workout ?? null;

	return (
		<Drawer open onOpenChange={(open) => !open && onClose()} direction="right">
			<DrawerContent>
				{!event && <EventDetailsDrawerSkeleton />}
				{event && (
					<>
						<DrawerHeader className="flex flex-row items-center justify-between gap-3 border-b pl-5 md:pl-6">
							<div className="flex min-w-0 items-center gap-3">
								<DrawerTitle className="truncate text-xl font-bold tracking-[-0.3px]">
									{event.title}
								</DrawerTitle>
								<EventTypeBadge type={event.type} label={event.typeLabel} />
							</div>
							<div className="flex shrink-0 items-center gap-2">
								<Button
									variant="outline"
									className="max-md:size-control max-md:has-[>svg]:px-0 md:h-control-sm md:gap-1.5 md:has-[>svg]:px-2.5"
									onClick={() => onSharingChange(true)}
								>
									<IconShare3 className="max-md:size-5" />
									<span className="max-md:sr-only">Share to chat</span>
								</Button>
								<DrawerCloseButton />
							</div>
						</DrawerHeader>
						<ShareToChatDialog
							open={isSharing}
							title={event.title}
							path={routes.schedule.view({ id: event.id })}
							targets={shareTargets}
							isLoadingTargets={isLoadingShareTargets}
							onOpenChange={onSharingChange}
							onShare={onShare}
						/>
						<div className="flex-1 space-y-6 overflow-y-auto px-5 pt-4 pb-5 md:space-y-7 md:px-6 md:pt-5 md:pb-6">
							{weather && (
								<SessionWeatherAlerts
									weather={weather}
									timezone={event.timezone}
								/>
							)}
							{isAdmin && !editing && !isConfirmingDelete && (
								<div className="flex justify-end">
									<Button
										type="button"
										variant="outline"
										className="md:h-control-sm md:gap-1.5 md:has-[>svg]:px-2.5"
										onClick={() => {
											setNotify(true);
											setIsConfirmingDelete(true);
										}}
									>
										<IconTrash />
										Delete event
									</Button>
								</div>
							)}
							{isAdmin && !editing && isConfirmingDelete && (
								<div className="flex flex-wrap items-center gap-2 rounded-xl border border-destructive-border px-3.5 py-3">
									<span className="basis-full text-[15px] md:min-w-40 md:flex-1 md:basis-auto md:text-sm">
										Delete this event{workout && " and its workout"}?
									</span>
									<Button
										type="button"
										variant="outline"
										className="flex-1 md:h-control-sm md:flex-none md:px-3"
										onClick={() => setIsConfirmingDelete(false)}
									>
										Cancel
									</Button>
									<Button
										type="button"
										variant="destructive"
										className="flex-1 md:h-control-sm md:flex-none md:px-3"
										disabled={isDeleting}
										onClick={async () => {
											setIsDeleting(true);
											try {
												await onDelete(event.id, { notify });
											} finally {
												setIsDeleting(false);
											}
										}}
									>
										Delete
									</Button>
									{notifyCount > 0 && (
										<div className="flex min-h-11 basis-full items-center md:min-h-0">
											<NotifyToggle
												label={notifyAthletesLabel(notifyCount)}
												checked={notify}
												onCheckedChange={setNotify}
											/>
										</div>
									)}
								</div>
							)}
							<section className="space-y-3 md:space-y-3.5">
								<SectionLabel
									action={
										isAdmin &&
										!editing && (
											<Button
												type="button"
												variant="ghost"
												className="md:h-control-sm md:gap-1.5 md:has-[>svg]:px-2.5"
												onClick={() => {
													setNotify(true);
													setEditing("details");
												}}
											>
												<IconPencil />
												Edit
											</Button>
										)
									}
								>
									Details
								</SectionLabel>
								{editing === "details" && (
									<>
										{notifyCount > 0 && (
											<NotifyToggle
												label={`${notifyAthletesLabel(notifyCount)} if the time or location changes`}
												checked={notify}
												onCheckedChange={setNotify}
											/>
										)}
										<EventDetailsForm
											event={event}
											onSubmit={async (input) => {
												await onSubmit(input, { notify });
												setEditing(null);
											}}
											onCancel={() => setEditing(null)}
										/>
									</>
								)}
								{editing !== "details" && (
									<dl className="space-y-3.5">
										<DetailRow icon={IconCalendarEvent} label="When">
											{formatEventDate(event.startAt, event.timezone)} ·{" "}
											{event.timeLabel}
										</DetailRow>
										{event.location && (
											<DetailRow icon={IconMapPin} label="Location">
												<a
													href={getMapsSearchUrl(event.location)}
													target="_blank"
													rel="noreferrer"
													className="underline underline-offset-3"
												>
													{event.location}
												</a>
											</DetailRow>
										)}
										<DetailRow icon={IconUsersGroup} label="Who">
											{event.groupLabel}
											{event.volunteer &&
												` · ${event.volunteer.filled} / ${event.volunteer.spots} filled`}
										</DetailRow>
										{event.description && (
											<div className="pl-8">
												<dt className="text-xs text-muted-foreground">Notes</dt>
												<dd className="mt-0.5 text-[15px] leading-[22px] whitespace-pre-line md:text-sm md:leading-[21px]">
													{event.description}
												</dd>
											</div>
										)}
									</dl>
								)}
							</section>
							{weather && !editing && (
								<SessionWeatherSection
									weather={weather}
									timezone={event.timezone}
									timeLabel={event.timeLabel}
								/>
							)}
							{myCrew && !editing && (
								<section className="space-y-3">
									<SectionLabel>Your boat</SectionLabel>
									<MyCrewCard myCrew={myCrew} />
								</section>
							)}
							{(workout || (event.type === "training" && isAdmin)) && (
								<section className="space-y-2">
									<SectionLabel
										action={
											<div className="flex flex-1 items-center gap-2">
												{workout && (
													<>
														<Badge
															className={cn(
																"border-transparent",
																intensityColorMap[workout.intensityCategory],
															)}
														>
															{workout.intensityCategory}
														</Badge>
														<Badge variant="outline">
															{formatActivityType(workout.activityType)}
														</Badge>
													</>
												)}
												{isAdmin && !editing && (
													<Button
														type="button"
														variant="outline"
														className="ml-auto md:h-control-sm md:gap-1.5 md:has-[>svg]:px-2.5"
														onClick={() => setEditing("workout")}
													>
														{workout && <IconPencil />}
														{!workout && <IconPlus />}
														{workout ? "Edit" : "Add"}
													</Button>
												)}
											</div>
										}
									>
										Workout
									</SectionLabel>
									{editing === "workout" && (
										<EventWorkoutForm
											event={event}
											isReadingWorkoutDescription={isReadingWorkoutDescription}
											onReadWorkoutDescription={onReadWorkoutDescription}
											onSubmit={async (input) => {
												// Workout edits never notify, so there's no choice to offer.
												await onSubmit(input, { notify: true });
												setEditing(null);
											}}
											onCancel={() => setEditing(null)}
										/>
									)}
									{editing !== "workout" && workout && (
										<div className="flex flex-col gap-2.5 rounded-xl border px-3.5 py-3">
											<p className="text-base font-semibold md:text-[15px]">
												{workout.description
													.split(";")
													.map((line) => line.trim())
													.filter(Boolean)
													.map((line) => (
														<span key={line} className="block">
															{line}
														</span>
													))}
											</p>
											{(workout.elapsedTime || workout.distance) && (
												<p className="text-sm text-muted-foreground">
													{[
														workout.elapsedTime &&
															formatDuration(workout.elapsedTime),
														workout.distance && formatMeters(workout.distance),
													]
														.filter(Boolean)
														.join(" · ")}
												</p>
											)}
											{workout.fragments.length > 0 && (
												<FragmentList
													fragments={workout.fragments}
													intensityCategory={workout.intensityCategory}
													analytics={analytics}
												/>
											)}
										</div>
									)}
									{editing !== "workout" && !workout && (
										<p className="rounded-xl border border-dashed border-faint-foreground p-3.5 text-[15px] text-muted-foreground md:text-sm">
											No workout planned yet.
										</p>
									)}
								</section>
							)}
							{isAdmin && crewsHref && !editing && (
								<section className="space-y-3">
									<SectionLabel>Crews</SectionLabel>
									<div className="flex flex-col gap-3 rounded-xl border px-3.5 py-3 md:flex-row md:items-center">
										<p className="flex-1 text-[15px] text-muted-foreground md:text-sm">
											Pick boats and auto-fill crews from everyone going.
											Members see their boat once you publish.
										</p>
										<Button
											variant="outline"
											className="md:h-control-sm md:gap-1.5 md:has-[>svg]:px-2.5"
											render={
												<a href={crewsHref}>
													<IconSailboat2 />
													Build crews
												</a>
											}
										/>
									</div>
								</section>
							)}
							{responses && !editing && (
								<section className="space-y-3">
									<SectionLabel>Responses</SectionLabel>
									<EventResponsesList type={event.type} responses={responses} />
								</section>
							)}
						</div>
					</>
				)}
			</DrawerContent>
		</Drawer>
	);
};

const DetailRow = ({
	icon: Icon,
	label,
	children,
}: {
	icon: React.ComponentType<{ className?: string }>;
	label: string;
	children: React.ReactNode;
}) => (
	<div className="flex gap-3">
		<Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
		<div className="min-w-0">
			<dt className="text-xs text-muted-foreground">{label}</dt>
			<dd className="mt-0.5 text-[15px] md:text-sm">{children}</dd>
		</div>
	</div>
);
