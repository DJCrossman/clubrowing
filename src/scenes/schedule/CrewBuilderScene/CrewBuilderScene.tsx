"use client";

import {
	DndContext,
	DragOverlay,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	IconChevronLeft,
	IconEyeOff,
	IconGripVertical,
	IconPencil,
	IconRefresh,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/useIsMobile";
import { boatClass, seatName } from "@/lib/crews/crew-labels";
import { routes } from "@/lib/routes";
import { toastError } from "@/lib/toast";
import { trpcClient } from "@/lib/trpc/client";
import type { CrewRower, Crews } from "@/lib/trpc/types";
import type { UpdateCrewSeats } from "@/schemas";
import { CrewBoatCard } from "./components/CrewBoatCard";
import { CrewBoatPicker } from "./components/CrewBoatPicker";
import { CrewSeatMenu } from "./components/CrewSeatMenu";
import { CrewSeatSheet } from "./components/CrewSeatSheet";
import { NOT_IN_BOAT_DROP_ID, NotInBoatList } from "./components/NotInBoatList";

type SeatChange = UpdateCrewSeats["seats"][number];

interface CrewBuilderSceneProps {
	eventId: string;
}

export const CrewBuilderScene = ({ eventId }: CrewBuilderSceneProps) => {
	const isMobile = useIsMobile();
	const utils = trpcClient.useUtils();
	const crews = trpcClient.crews.getCrews.useQuery({ eventId });
	const responses = trpcClient.schedule.getResponses.useQuery({ eventId });
	const [isPickingBoats, setIsPickingBoats] = useState(false);
	const [editingSeat, setEditingSeat] = useState<{
		crewBoatId: string;
		seat: number;
	} | null>(null);
	const [liftedAthleteId, setLiftedAthleteId] = useState<string | null>(null);
	const sensors = useSensors(
		useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
		useSensor(KeyboardSensor),
	);

	const setBoats = trpcClient.crews.setBoats.useMutation({
		onSuccess: (data) => utils.crews.getCrews.setData({ eventId }, data),
		onError: toastError,
	});
	const fillCrews = trpcClient.crews.fillCrews.useMutation({
		onSuccess: (data) => utils.crews.getCrews.setData({ eventId }, data),
		onError: toastError,
	});
	const clearCrews = trpcClient.crews.clearCrews.useMutation({
		onSuccess: (data) => utils.crews.getCrews.setData({ eventId }, data),
		onError: toastError,
	});
	const publishCrews = trpcClient.crews.publishCrews.useMutation({
		onSuccess: (data) => {
			utils.crews.getCrews.setData({ eventId }, data);
			toast.success("Crews published. Everyone in a boat gets a notification.");
		},
		onError: toastError,
	});
	const updateSeats = trpcClient.crews.updateSeats.useMutation({
		onMutate: async ({ seats }) => {
			await utils.crews.getCrews.cancel({ eventId });
			const previous = utils.crews.getCrews.getData({ eventId });
			utils.crews.getCrews.setData(
				{ eventId },
				(current) => current && withSeatChanges({ crews: current, seats }),
			);
			return { previous };
		},
		onSuccess: (data) => utils.crews.getCrews.setData({ eventId }, data),
		onError: (error, _input, context) => {
			utils.crews.getCrews.setData({ eventId }, context?.previous);
			toastError(error);
		},
	});

	const allSeats =
		crews.data?.boats.flatMap((boat) =>
			boat.seats.map((seat) => ({
				...seat,
				crewBoatId: boat.crewBoatId,
				boatName: boat.name,
				seatCount: boat.seatCount,
			})),
		) ?? [];
	const editingBoat = crews.data?.boats.find(
		({ crewBoatId }) => crewBoatId === editingSeat?.crewBoatId,
	);
	const editedSeat = editingBoat?.seats.find(
		({ seat }) => seat === editingSeat?.seat,
	);
	const seatedRowers = allSeats.flatMap((seat) => {
		if (!seat.athleteId || !seat.name || !seat.initials) return [];
		if (
			seat.crewBoatId === editingSeat?.crewBoatId &&
			seat.seat === editingSeat.seat
		) {
			return [];
		}
		return [
			{
				crewBoatId: seat.crewBoatId,
				seat: seat.seat,
				place: `${seat.boatName} · ${seatName(seat)}`,
				athleteId: seat.athleteId,
				name: seat.name,
				initials: seat.initials,
				isLocked: seat.isLocked,
			},
		];
	});
	const lifted =
		crews.data?.notInBoat.find(
			({ athleteId }) => athleteId === liftedAthleteId,
		) ?? allSeats.find(({ athleteId }) => athleteId === liftedAthleteId);
	const isPicking = isPickingBoats || crews.data?.boats.length === 0;
	const isPublished = !!crews.data?.publishedAt;
	const isBusy =
		fillCrews.isPending || clearCrews.isPending || publishCrews.isPending;

	// Puts a rower in a seat; whoever sat there takes the rower's old seat, or
	// leaves the boats when the rower came from outside them.
	const saveSeat = ({ crewBoatId, seat, athleteId, isLocked }: SeatChange) => {
		const target = allSeats.find(
			(candidate) =>
				candidate.crewBoatId === crewBoatId && candidate.seat === seat,
		);
		if (!target) return;
		if (target.athleteId === athleteId && target.isLocked === isLocked) return;
		const from = allSeats.find(
			(candidate) =>
				!!athleteId &&
				candidate.athleteId === athleteId &&
				candidate !== target,
		);
		if (!from) {
			updateSeats.mutate({
				eventId,
				seats: [{ crewBoatId, seat, athleteId, isLocked }],
			});
			return;
		}
		updateSeats.mutate({
			eventId,
			seats: [
				{ crewBoatId, seat, athleteId, isLocked },
				{
					crewBoatId: from.crewBoatId,
					seat: from.seat,
					athleteId: target.athleteId,
					isLocked: from.isLocked,
				},
			],
		});
	};

	return (
		<SidebarProvider className="[--header-height:calc(var(--spacing)*12)]">
			<AppSidebar />
			<SidebarInset>
				<SiteHeader
					breadcrumbs={[
						{ label: "Schedule", href: routes.schedule.list() },
						{
							label: crews.data?.event.title ?? "Session",
							href: routes.schedule.view({ id: eventId }),
						},
						{ label: isPicking ? "Build crews" : "Crews" },
					]}
				/>
				<div className="flex flex-1 flex-col">
					<header className="flex flex-col gap-2 border-b px-2 pt-2 pb-3.5 md:flex-row md:flex-wrap md:items-end md:gap-3 md:border-b-0 md:px-6 md:pt-4 md:pb-0">
						<div className="flex min-w-0 flex-col gap-2 md:min-w-70 md:flex-1 md:gap-1.5">
							<Link
								href={routes.schedule.view({ id: eventId })}
								className="flex min-h-11 items-center gap-0.5 self-start pr-2 text-base md:min-h-0 md:gap-1 md:pr-0 md:text-[13px] md:text-muted-foreground"
							>
								<IconChevronLeft className="size-6 md:size-4" />
								{crews.data?.event.title ?? "Back to the session"}
							</Link>
							<div className="mx-2 flex items-center gap-2 md:mx-0 md:gap-2.5">
								<h1 className="flex-1 text-[28px] font-bold tracking-[-0.5px] md:flex-none md:text-[26px] md:tracking-[-0.4px]">
									{isPicking ? "Build crews" : "Crews"}
								</h1>
								{crews.data && !isPicking && (
									<span className="inline-flex items-center gap-1.5 rounded-full border border-faint-foreground px-2.5 py-0.5 text-xs font-semibold text-subtle-foreground max-md:hidden">
										{!isPublished && <IconEyeOff className="size-3" />}
										{!isPublished && "Draft · only admins can see this"}
										{isPublished && <IconUsers className="size-3" />}
										{isPublished && "Published · members see their boat"}
									</span>
								)}
								{crews.data && !isPicking && (
									<div className="flex gap-2 md:hidden">
										<Button
											type="button"
											variant="outline"
											onClick={() => setIsPickingBoats(true)}
										>
											<IconPencil />
											Boats
										</Button>
										<Button
											type="button"
											variant="outline"
											size="icon"
											aria-label="Clear crews"
											disabled={isBusy}
											onClick={() => clearCrews.mutate({ eventId })}
										>
											<IconX />
										</Button>
									</div>
								)}
							</div>
							{crews.data && (
								<div className="mx-2 flex flex-wrap items-center gap-2 md:mx-0">
									<span className="text-[15px] text-muted-foreground md:text-sm">
										{crews.data.event.dateLabel} · {crews.data.event.timeLabel}
										{responses.data &&
											` · ${responses.data.going.length} going`}
										{responses.data &&
											responses.data.maybe.length > 0 &&
											` · ${responses.data.maybe.length} maybe`}
									</span>
									{!isPicking && (
										<span className="inline-flex items-center gap-1.5 rounded-full border border-faint-foreground px-2.5 py-0.5 text-xs font-semibold text-subtle-foreground md:hidden">
											{!isPublished && <IconEyeOff className="size-3" />}
											{!isPublished && "Draft · only admins can see this"}
											{isPublished && <IconUsers className="size-3" />}
											{isPublished && "Published · members see their boat"}
										</span>
									)}
								</div>
							)}
						</div>
						{crews.data && !isPicking && (
							<div
								role="toolbar"
								aria-label="Crew actions"
								className="flex flex-wrap items-center gap-2 max-md:hidden"
							>
								<Button
									type="button"
									variant="ghost"
									onClick={() => setIsPickingBoats(true)}
								>
									<IconPencil />
									Boats
								</Button>
								<Button
									type="button"
									variant="outline"
									disabled={isBusy}
									onClick={() => fillCrews.mutate({ eventId })}
								>
									<IconRefresh />
									Re-fill
								</Button>
								<Button
									type="button"
									variant="outline"
									disabled={isBusy}
									onClick={() => clearCrews.mutate({ eventId })}
								>
									<IconX />
									Clear
								</Button>
								<Button
									type="button"
									disabled={isBusy || isPublished}
									onClick={() => publishCrews.mutate({ eventId })}
								>
									{isPublished ? "Published" : "Publish crews"}
								</Button>
							</div>
						)}
						{crews.data && !isPicking && (
							<p className="basis-full text-[13px] text-muted-foreground max-md:hidden">
								Drag a name to move it. Drop on a taken seat to swap. Re-fill
								and Clear leave locked seats as they are.{" "}
								{isPublished && "Changes notify the rowers they move."}
								{!isPublished &&
									"Publishing sends everyone in a boat a notification."}
							</p>
						)}
					</header>
					{crews.error && (
						<p className="px-4 pt-4 text-[15px] text-muted-foreground md:px-6">
							{crews.error.message}
						</p>
					)}
					{!crews.data && !crews.error && (
						<div className="flex flex-col gap-3 px-4 pt-4 md:flex-row md:px-6">
							<Skeleton className="h-80 rounded-xl md:flex-1" />
							<Skeleton className="h-80 rounded-xl md:flex-1" />
						</div>
					)}
					{crews.data && isPicking && (
						<div className="flex flex-1 flex-col md:px-6 md:pt-5 md:pb-6">
							<CrewBoatPicker
								boats={[
									...crews.data.boats.map(
										({ boatId, name, seatCount, rigging, hasCox }) => ({
											boatId,
											name,
											seatCount,
											rigging,
											hasCox,
										}),
									),
									...crews.data.availableBoats,
								]}
								initialBoatIds={crews.data.boats.map(({ boatId }) => boatId)}
								goingCount={responses.data?.going.length ?? 0}
								isSaving={setBoats.isPending || fillCrews.isPending}
								hasCrews={crews.data.boats.length > 0}
								onAutoFill={(boatIds) => {
									setIsPickingBoats(true);
									setBoats.mutate(
										{ eventId, boatIds },
										{
											onSuccess: () =>
												fillCrews.mutate(
													{ eventId },
													{ onSuccess: () => setIsPickingBoats(false) },
												),
										},
									);
								}}
								onSave={(boatIds) => {
									setIsPickingBoats(true);
									setBoats.mutate(
										{ eventId, boatIds },
										{ onSuccess: () => setIsPickingBoats(false) },
									);
								}}
								onCancel={() => setIsPickingBoats(false)}
							/>
						</div>
					)}
					{crews.data && !isPicking && (
						<DndContext
							sensors={sensors}
							onDragStart={({ active }) => {
								setEditingSeat(null);
								setLiftedAthleteId(String(active.id));
							}}
							onDragCancel={() => setLiftedAthleteId(null)}
							onDragEnd={({ active, over }) => {
								setLiftedAthleteId(null);
								const athleteId = String(active.id);
								if (over?.id === NOT_IN_BOAT_DROP_ID) {
									const from = allSeats.find(
										(seat) => seat.athleteId === athleteId,
									);
									if (from) {
										saveSeat({
											crewBoatId: from.crewBoatId,
											seat: from.seat,
											athleteId: null,
											isLocked: false,
										});
									}
									return;
								}
								const target = allSeats.find(
									(seat) => `${seat.crewBoatId}:${seat.seat}` === over?.id,
								);
								if (target && !target.isLocked) {
									saveSeat({
										crewBoatId: target.crewBoatId,
										seat: target.seat,
										athleteId,
										isLocked: false,
									});
								}
							}}
						>
							<div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-5 md:flex-row md:flex-wrap md:items-start md:gap-4 md:px-6 md:pb-6">
								{crews.data.boats.map((boat) => (
									<CrewBoatCard
										key={boat.crewBoatId}
										boat={boat}
										editingSeat={
											editingSeat?.crewBoatId === boat.crewBoatId
												? editingSeat.seat
												: null
										}
										liftedAthleteId={liftedAthleteId}
										seatMenu={
											!isMobile &&
											editingBoat &&
											editedSeat && (
												<CrewSeatMenu
													boatName={editingBoat.name}
													seat={editedSeat}
													seatCount={editingBoat.seatCount}
													notInBoat={crews.data?.notInBoat ?? []}
													seatedRowers={seatedRowers}
													onPick={(athleteId) => {
														setEditingSeat(null);
														saveSeat({
															crewBoatId: editingBoat.crewBoatId,
															seat: editedSeat.seat,
															athleteId,
															isLocked: editedSeat.isLocked,
														});
													}}
													onLockChange={(isLocked) =>
														saveSeat({
															crewBoatId: editingBoat.crewBoatId,
															seat: editedSeat.seat,
															athleteId: editedSeat.athleteId,
															isLocked,
														})
													}
													onEmpty={() => {
														setEditingSeat(null);
														saveSeat({
															crewBoatId: editingBoat.crewBoatId,
															seat: editedSeat.seat,
															athleteId: null,
															isLocked: false,
														});
													}}
												/>
											)
										}
										onEditSeat={(seat) =>
											setEditingSeat({ crewBoatId: boat.crewBoatId, seat })
										}
										onEditEnd={() => setEditingSeat(null)}
									/>
								))}
								<NotInBoatList
									rowers={crews.data.notInBoat}
									liftedAthleteId={liftedAthleteId}
									onAddBoat={() => setIsPickingBoats(true)}
								/>
							</div>
							<DragOverlay dropAnimation={null}>
								{lifted && (
									<div className="flex h-12 -rotate-2 cursor-grabbing items-center gap-2.5 rounded-lg border border-faint-foreground bg-input px-3 shadow-lg">
										<IconGripVertical className="size-4 text-muted-foreground" />
										<Avatar className="size-7">
											<AvatarFallback className="bg-faint-foreground/50 text-[11px] font-bold">
												{lifted.initials}
											</AvatarFallback>
										</Avatar>
										<span className="truncate text-[15px] font-semibold md:text-sm">
											{lifted.name}
										</span>
									</div>
								)}
							</DragOverlay>
						</DndContext>
					)}
					{crews.data && !isPicking && (
						<div className="sticky bottom-(--mobile-nav-height) mt-auto flex flex-col gap-2 border-t bg-background px-4 pt-3 pb-4 md:hidden">
							<span className="text-[13px] text-muted-foreground">
								Hold and drag a name to move or swap it. Tap a seat for more.
								Re-fill keeps locked seats.{" "}
								{isPublished && "Changes notify the rowers they move."}
								{!isPublished &&
									"Publishing sends everyone in a boat a notification."}
							</span>
							<div className="flex gap-2">
								<Button
									type="button"
									variant="outline"
									className="flex-1"
									disabled={isBusy}
									onClick={() => fillCrews.mutate({ eventId })}
								>
									<IconRefresh />
									Re-fill
								</Button>
								<Button
									type="button"
									className="flex-[1.4]"
									disabled={isBusy || isPublished}
									onClick={() => publishCrews.mutate({ eventId })}
								>
									{isPublished ? "Published" : "Publish crews"}
								</Button>
							</div>
						</div>
					)}
				</div>
				{isMobile && editingBoat && editedSeat && crews.data && (
					<CrewSeatSheet
						key={`${editingBoat.crewBoatId}:${editedSeat.seat}`}
						boatName={editingBoat.name}
						boatCode={boatClass(editingBoat).code}
						seat={editedSeat}
						seatCount={editingBoat.seatCount}
						notInBoat={crews.data.notInBoat}
						seatedRowers={seatedRowers}
						onSave={({ athleteId, isLocked }) => {
							setEditingSeat(null);
							saveSeat({
								crewBoatId: editingBoat.crewBoatId,
								seat: editedSeat.seat,
								athleteId,
								isLocked,
							});
						}}
						onEmpty={() => {
							setEditingSeat(null);
							saveSeat({
								crewBoatId: editingBoat.crewBoatId,
								seat: editedSeat.seat,
								athleteId: null,
								isLocked: false,
							});
						}}
						onClose={() => setEditingSeat(null)}
					/>
				)}
			</SidebarInset>
		</SidebarProvider>
	);
};

// The crews as they will be once the server applies these seats, so a drag
// lands at once. A rower moved in from an unlisted seat leaves it empty.
function withSeatChanges({
	crews,
	seats,
}: {
	crews: Crews;
	seats: SeatChange[];
}): Crews {
	const rowers = new Map<string, CrewRower>(
		crews.notInBoat.map((rower) => [rower.athleteId, rower]),
	);
	for (const {
		athleteId,
		name,
		initials,
		isExperienced,
	} of crews.boats.flatMap((boat) => boat.seats)) {
		if (athleteId && name && initials) {
			rowers.set(athleteId, {
				athleteId,
				name,
				initials,
				isExperienced,
				rsvp: "yes",
			});
		}
	}
	const movedIds = new Set(
		seats.flatMap(({ athleteId }) => (athleteId ? [athleteId] : [])),
	);
	const boats = crews.boats.map((boat) => ({
		...boat,
		seats: boat.seats.map((seat) => {
			const change = seats.find(
				(candidate) =>
					candidate.crewBoatId === boat.crewBoatId &&
					candidate.seat === seat.seat,
			);
			if (!change && !(seat.athleteId && movedIds.has(seat.athleteId))) {
				return seat;
			}
			const rower = change?.athleteId
				? rowers.get(change.athleteId)
				: undefined;
			return {
				...seat,
				athleteId: rower?.athleteId ?? null,
				name: rower?.name ?? null,
				initials: rower?.initials ?? null,
				isExperienced: rower?.isExperienced ?? false,
				isLocked: change?.isLocked ?? seat.isLocked,
			};
		}),
	}));
	const seatedIds = new Set(
		boats.flatMap(({ seats }) => seats.map(({ athleteId }) => athleteId)),
	);
	return {
		...crews,
		boats,
		notInBoat: [...rowers.values()].filter(
			({ athleteId }) => !seatedIds.has(athleteId),
		),
	};
}
