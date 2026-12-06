"use client";

import { IconCalendarShare, IconPlus, IconTable } from "@tabler/icons-react";

import { useMutation } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import type { ParseEventsPromptResult } from "@/app/api/v1/events/parse-prompt/route";
import type { ParseDescriptionResult } from "@/app/api/v1/workouts/parse-description/route";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useAuth";
import { useReadWorkoutDescription } from "@/hooks/useReadWorkoutDescription";
import { useShareToChat } from "@/hooks/useShareToChat";
import { routes, type ScheduleRoutes } from "@/lib/routes";
import { countNotifiable } from "@/lib/schedule/changes";
import {
	CLUB_TIMEZONE,
	formatWeekRange,
	parseWeekStart,
	startOfWeek,
} from "@/lib/schedule/week";
import { toastError, withErrorToast } from "@/lib/toast";
import { trpcClient } from "@/lib/trpc/client";
import type {
	AnalyticMetrics,
	EventResponses,
	ScheduleEvent,
	ScheduleWeek,
} from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import type { EventType, ScheduleTypeFilter } from "@/schemas";
import {
	DayRow,
	EventCard,
	EventCreateDrawer,
	EventDetailsDrawer,
	FilterChip,
	NudgeDialog,
	SubscribeDialog,
	WeekNavigation,
} from "./components";
import { formatNudgeResult } from "./utils/formatNudgeResult";

const TYPE_FILTERS = [
	{ value: "all", label: "All" },
	{ value: "training", label: "Training" },
	{ value: "regatta", label: "Regattas" },
	{ value: "volunteer", label: "Volunteer" },
	{ value: "social", label: "Socials" },
] satisfies { value: ScheduleTypeFilter; label: string }[];

export interface ScheduleViewProps {
	schedule: ScheduleWeek;
	filters: { type: ScheduleTypeFilter; group?: string };
	selectedEvent: ScheduleEvent | null;
	responses: EventResponses | null;
	analytics: Pick<AnalyticMetrics, "lastTwoKm" | "lastSixKm"> | null;
	isCreateDrawerOpen: boolean;
}

interface IProps extends ScheduleViewProps {
	title?: ReactNode;
	scheduleRoutes: ScheduleRoutes;
	/** Groups to filter by; leave out to lock the view to one group. */
	groups?: { id: string; name: string }[];
}

export const ScheduleView = ({
	schedule,
	filters,
	selectedEvent,
	responses,
	analytics,
	isCreateDrawerOpen,
	title,
	scheduleRoutes,
	groups,
}: IProps) => {
	const router = useRouter();
	const { isAdmin, hasAthlete } = useCurrentUser();
	const [isNavigating, startNavigation] = useTransition();
	const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);
	const [nudgeEvent, setNudgeEvent] = useState<ScheduleEvent | null>(null);
	const [sharingEventId, setSharingEventId] = useState<string | null>(null);
	const isSharingEvent = !!selectedEvent && sharingEventId === selectedEvent.id;
	const shareToChat = useShareToChat({ isEnabled: isSharingEvent });
	const { readWorkoutDescription, isReadingWorkoutDescription } =
		useReadWorkoutDescription();
	const defaultDay =
		schedule.days.find((day) => day.isToday)?.date ?? schedule.weekStart;

	const utils = trpcClient.useUtils();
	const rsvp = trpcClient.schedule.rsvp.useMutation();
	const nudge = trpcClient.schedule.nudge.useMutation();
	const createEvent = trpcClient.schedule.createEvent.useMutation();
	const createEvents = trpcClient.schedule.createEvents.useMutation();
	const updateEvent = trpcClient.schedule.updateEvent.useMutation();
	const deleteEvent = trpcClient.schedule.deleteEvent.useMutation();
	const calendarToken = trpcClient.schedule.getCalendarToken.useMutation({
		onError: toastError,
	});
	const rotateCalendarToken =
		trpcClient.schedule.rotateCalendarToken.useMutation({
			onSuccess: () => toast.success("Your old calendar link stopped working"),
			onError: toastError,
		});
	const readEventsPrompt = useMutation({
		mutationFn: async ({
			prompt,
			type,
			startDate,
			repeatUntil,
		}: {
			prompt: string;
			type: EventType;
			startDate: string;
			repeatUntil?: string;
		}) => {
			const response = await fetch("/api/v1/events/parse-prompt", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ prompt, type, startDate, repeatUntil }),
			});
			if (!response.ok) {
				const body = await response.json().catch(() => ({}));
				throw new Error(body?.error || "Failed to parse prompt");
			}
			const { events }: ParseEventsPromptResult = await response.json();
			// Repeated sessions share a description, so each is read once. One at a time,
			// since the local model handles a single request at a time anyway.
			const workouts = new Map<string, ParseDescriptionResult>();
			for (const description of new Set(
				events.flatMap((event) => event.workout?.description ?? []),
			)) {
				const parsed = await readWorkoutDescription(description).catch(
					() => undefined,
				);
				if (parsed) workouts.set(description, parsed);
			}
			const weeks = await Promise.all(
				[
					...new Set(
						events
							.filter((event) => event.type === "training" && !event.startTime)
							.map((event) => parseWeekStart(event.date).toISODate()),
					),
				].map((weekStart) =>
					utils.schedule.getWeek.fetch({ weekStart, type: "training" }),
				),
			);
			const emptySessionStartTimes = new Map(
				weeks.flatMap(({ days }) =>
					days.map((day): [string, string[]] => [
						day.date,
						day.events
							.filter((event) => !event.allDay && !event.workout)
							.map((event) =>
								DateTime.fromISO(event.startAt, {
									zone: event.timezone,
								}).toFormat("HH:mm"),
							),
					]),
				),
			);
			return { events, workouts, emptySessionStartTimes };
		},
	});

	const weekStart = DateTime.fromISO(schedule.weekStart, {
		zone: CLUB_TIMEZONE,
	}) as DateTime<true>;
	const routeParams = {
		week: weekStart,
		type: filters.type,
		group: filters.group,
	};

	const navigate = (url: string) =>
		startNavigation(() => router.push(url, { scroll: false }));
	const closeOverlay = () => navigate(scheduleRoutes.list(routeParams));

	return (
		<>
			<div className="flex flex-1 flex-col">
				<div className="@container/main flex flex-1 flex-col gap-3 px-4 pt-4 pb-6 md:gap-5 md:pt-5 md:pb-8 lg:px-6">
					<div className="flex items-center justify-between gap-2">
						{title ?? <span />}
						<div className="flex items-center gap-2">
							<Button
								type="button"
								variant="outline"
								className="max-md:size-control max-md:has-[>svg]:px-0"
								onClick={() => {
									setIsSubscribeOpen(true);
									if (!calendarToken.data && !calendarToken.isPending) {
										calendarToken.mutate();
									}
								}}
							>
								<IconCalendarShare className="size-4 max-md:size-5" />
								<span className="max-md:sr-only">Subscribe</span>
							</Button>
							{isAdmin && (
								<Button
									variant="outline"
									className="max-md:size-control max-md:has-[>svg]:px-0"
									render={
										<a
											href={routes.schedule.bulkEditTraining({
												week: weekStart,
											})}
										>
											<IconTable className="size-4 max-md:size-5" />
											<span className="max-md:sr-only">Bulk edit training</span>
										</a>
									}
								/>
							)}
							{isAdmin && (
								<Button
									type="button"
									className="max-md:size-control max-md:has-[>svg]:px-0"
									onClick={() => navigate(scheduleRoutes.create(routeParams))}
								>
									<IconPlus className="size-4 max-md:size-5" />
									<span className="max-md:sr-only">New event</span>
								</Button>
							)}
						</div>
					</div>
					<div className="flex flex-col gap-3">
						<div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-between">
							<WeekNavigation
								label={formatWeekRange(weekStart)}
								isCurrentWeek={schedule.days.some((day) => day.isToday)}
								onPrevious={() =>
									navigate(
										scheduleRoutes.list({
											...routeParams,
											week: weekStart.minus({ weeks: 1 }),
										}),
									)
								}
								onNext={() =>
									navigate(
										scheduleRoutes.list({
											...routeParams,
											week: weekStart.plus({ weeks: 1 }),
										}),
									)
								}
								onThisWeek={() =>
									navigate(
										scheduleRoutes.list({ ...routeParams, week: undefined }),
									)
								}
							/>
							<fieldset
								aria-label="Event type"
								className="flex min-w-0 flex-wrap gap-1.5 md:gap-2"
							>
								{TYPE_FILTERS.map(({ value, label }) => (
									<FilterChip
										key={value}
										isActive={filters.type === value}
										className="max-md:px-2.5"
										onClick={() =>
											navigate(
												scheduleRoutes.list({ ...routeParams, type: value }),
											)
										}
									>
										{label}
									</FilterChip>
								))}
							</fieldset>
						</div>
						{groups && groups.length > 0 && (
							<fieldset
								aria-label="Group"
								className="flex min-w-0 flex-wrap gap-2"
							>
								<FilterChip
									isActive={!filters.group}
									onClick={() =>
										navigate(
											scheduleRoutes.list({
												...routeParams,
												group: undefined,
											}),
										)
									}
								>
									All groups
								</FilterChip>
								{groups.map((group) => (
									<FilterChip
										key={group.id}
										isActive={filters.group === group.id}
										onClick={() =>
											navigate(
												scheduleRoutes.list({
													...routeParams,
													group: group.id,
												}),
											)
										}
									>
										{group.name}
									</FilterChip>
								))}
							</fieldset>
						)}
					</div>
					<div
						className={cn(
							"flex flex-col gap-2 transition-opacity",
							isNavigating && "opacity-60",
						)}
					>
						<div className="flex flex-col">
							{schedule.days.map((day) => (
								<DayRow key={day.date} day={day}>
									{day.events.map((event) => (
										<EventCard
											key={event.id}
											event={event}
											isAdmin={isAdmin}
											viewHref={scheduleRoutes.view({
												...routeParams,
												id: event.id,
											})}
											onRsvp={async (eventId, status) => {
												const result = await withErrorToast(
													rsvp.mutateAsync({ eventId, status }),
												);
												router.refresh();
												return result.status;
											}}
											onNudge={setNudgeEvent}
										/>
									))}
								</DayRow>
							))}
						</div>
					</div>
				</div>
			</div>
			<EventCreateDrawer
				isOpen={isCreateDrawerOpen && isAdmin}
				defaultDate={defaultDay}
				isReadingEventsPrompt={readEventsPrompt.isPending}
				isReadingWorkoutDescription={isReadingWorkoutDescription}
				onReadEventsPrompt={readEventsPrompt.mutateAsync}
				onReadWorkoutDescription={readWorkoutDescription}
				onClose={closeOverlay}
				onSubmit={async (input) => {
					const event = await withErrorToast(createEvent.mutateAsync(input));
					toast.success("Event created");
					navigate(
						scheduleRoutes.list({
							...routeParams,
							week: startOfWeek(
								DateTime.fromISO(event.startAt, {
									zone: event.timezone,
								}) as DateTime<true>,
							),
						}),
					);
					router.refresh();
				}}
				onSubmitMany={async (events) => {
					const { created, filled, failed, firstStartAt } =
						await withErrorToast(createEvents.mutateAsync({ events }));
					if (!firstStartAt) {
						toast.error("None of the events could be created");
						return;
					}
					const labels = [];
					if (created > 0 || filled === 0) {
						labels.push(
							`${created} ${created === 1 ? "event" : "events"} created`,
						);
					}
					if (filled > 0) {
						labels.push(
							`${filled} ${filled === 1 ? "workout added to an existing session" : "workouts added to existing sessions"}`,
						);
					}
					if (failed > 0) {
						toast.warning(`${labels.join(", ")}, ${failed} failed`);
					} else {
						toast.success(labels.join(", "));
					}
					navigate(
						scheduleRoutes.list({
							...routeParams,
							week: startOfWeek(
								DateTime.fromISO(firstStartAt, {
									zone: CLUB_TIMEZONE,
								}) as DateTime<true>,
							),
						}),
					);
					router.refresh();
				}}
			/>
			<EventDetailsDrawer
				key={selectedEvent?.id}
				event={selectedEvent}
				responses={responses}
				analytics={analytics}
				isAdmin={isAdmin}
				notifyCount={selectedEvent ? countNotifiable(selectedEvent) : 0}
				isSharing={isSharingEvent}
				shareTargets={shareToChat.targets}
				isLoadingShareTargets={shareToChat.isLoadingTargets}
				isReadingWorkoutDescription={isReadingWorkoutDescription}
				onReadWorkoutDescription={readWorkoutDescription}
				onSharingChange={(isSharing) =>
					setSharingEventId(isSharing ? (selectedEvent?.id ?? null) : null)
				}
				onShare={shareToChat.share}
				onClose={closeOverlay}
				onSubmit={async (input, { notify }) => {
					if (!selectedEvent) return;
					await withErrorToast(
						updateEvent.mutateAsync({ ...input, id: selectedEvent.id, notify }),
					);
					toast.success("Event updated");
					router.refresh();
				}}
				onDelete={async (eventId, { notify }) => {
					await withErrorToast(
						deleteEvent.mutateAsync({ id: eventId, notify }),
					);
					toast.success("Event deleted");
					closeOverlay();
					router.refresh();
				}}
			/>
			<NudgeDialog
				event={nudgeEvent}
				onClose={() => setNudgeEvent(null)}
				onConfirm={async (eventId) => {
					const { count, reached } = await withErrorToast(
						nudge.mutateAsync({ eventId }),
					);
					toast.success(formatNudgeResult(count, reached));
				}}
			/>
			<SubscribeDialog
				isOpen={isSubscribeOpen}
				token={
					rotateCalendarToken.data?.token ?? calendarToken.data?.token ?? null
				}
				isResetting={rotateCalendarToken.isPending}
				canReply={hasAthlete}
				onReset={() => rotateCalendarToken.mutate()}
				onClose={() => setIsSubscribeOpen(false)}
			/>
		</>
	);
};
