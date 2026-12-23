"use client";

import { IconCheck, IconLock, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { SectionLabel } from "@/components/drawer-details";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { seatName } from "@/lib/crews/crew-labels";
import type { CrewRower, CrewSeat } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";

/** A rower in another seat, who a seat's rower can swap with. */
export interface SeatedRower {
	crewBoatId: string;
	seat: number;
	/** Where they sit, like "Wascana · Seat 5". */
	place: string;
	athleteId: string;
	name: string;
	initials: string;
	isLocked: boolean;
}

interface CrewSeatSheetProps {
	boatName: string;
	boatCode: string;
	seat: CrewSeat;
	seatCount: number;
	notInBoat: CrewRower[];
	seatedRowers: SeatedRower[];
	onSave: (seat: { athleteId: string | null; isLocked: boolean }) => void;
	onEmpty: () => void;
	onClose: () => void;
}

// The phone's seat editor: pick who swaps in, lock the seat, or empty it, then Done.
export const CrewSeatSheet = ({
	boatName,
	boatCode,
	seat,
	seatCount,
	notInBoat,
	seatedRowers,
	onSave,
	onEmpty,
	onClose,
}: CrewSeatSheetProps) => {
	const [pickedId, setPickedId] = useState<string | null>(null);
	const [isLocked, setIsLocked] = useState(seat.isLocked);
	const picked =
		notInBoat.find(({ athleteId }) => athleteId === pickedId) ??
		seatedRowers.find(({ athleteId }) => athleteId === pickedId);
	const pickedPlace =
		seatedRowers.find(({ athleteId }) => athleteId === pickedId)?.place ??
		"Not in a boat";

	return (
		<Drawer open onOpenChange={(open) => !open && onClose()}>
			<DrawerContent>
				<DrawerHeader className="flex flex-row items-center gap-2 border-b pr-4 pb-3 pl-5">
					<div className="flex min-w-0 flex-1 flex-col gap-0.5">
						<DrawerTitle className="text-xl font-bold tracking-[-0.3px]">
							{seatName({ seat: seat.seat, seatCount })}
							{seat.side && <span className="capitalize"> · {seat.side}</span>}
						</DrawerTitle>
						<DrawerDescription>
							{boatName} · {boatCode}
						</DrawerDescription>
					</div>
					<DrawerCloseButton />
				</DrawerHeader>
				<div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-4 pb-5">
					<section className="flex flex-col gap-2.5">
						<SectionLabel>In this seat</SectionLabel>
						<div className="flex items-center gap-3">
							{(picked || seat.athleteId) && (
								<Avatar className="size-9">
									<AvatarFallback className="bg-input text-[13px] font-bold">
										{picked?.initials ?? seat.initials}
									</AvatarFallback>
								</Avatar>
							)}
							{!picked && !seat.athleteId && (
								<span
									aria-hidden="true"
									className="size-9 shrink-0 rounded-full border border-dashed border-faint-foreground"
								/>
							)}
							<span className="flex min-w-0 flex-1 flex-col">
								<span className="text-[15px] font-medium">
									{picked?.name ?? seat.name ?? "Empty seat"}
								</span>
								{picked && seat.name && (
									<span className="text-[13px] text-muted-foreground">
										{seat.name} goes to {pickedPlace.toLowerCase()}
									</span>
								)}
							</span>
						</div>
					</section>
					<section className="flex flex-col gap-2">
						<SectionLabel>
							{seat.name ? `Swap ${seat.name} with` : "Put in this seat"}
						</SectionLabel>
						<fieldset
							aria-label={
								seat.name ? `Swap ${seat.name} with` : "Put in this seat"
							}
							className="flex flex-col overflow-hidden rounded-xl border"
						>
							{[
								...notInBoat.map((rower) => ({
									...rower,
									place: "Not in a boat",
									isLocked: false,
								})),
								...seatedRowers.map((rower) => ({
									...rower,
									rsvp: "yes",
								})),
							].map((rower) => (
								<button
									key={rower.athleteId}
									type="button"
									aria-pressed={rower.athleteId === pickedId}
									disabled={rower.isLocked}
									onClick={() =>
										setPickedId(
											rower.athleteId === pickedId ? null : rower.athleteId,
										)
									}
									className={cn(
										"flex min-h-13 items-center gap-3 border-t px-3.5 text-left first:border-t-0 disabled:opacity-50",
										rower.athleteId === pickedId && "bg-input",
									)}
								>
									<Avatar className="size-8">
										<AvatarFallback className="bg-faint-foreground/40 text-xs font-bold">
											{rower.initials}
										</AvatarFallback>
									</Avatar>
									<span className="flex min-w-0 flex-1 flex-col">
										<span className="truncate text-[15px] font-medium">
											{rower.name}
										</span>
										<span className="text-[13px] text-muted-foreground">
											{rower.place}
										</span>
									</span>
									{rower.rsvp === "maybe" && (
										<span className="rounded-sm bg-warning-tint px-2 py-0.5 text-xs font-semibold text-warning">
											Maybe
										</span>
									)}
									{rower.isLocked && (
										<IconLock
											role="img"
											aria-label="Locked"
											className="size-4 shrink-0 text-subtle-foreground"
										/>
									)}
									<IconCheck
										className={cn(
											"size-4.5 shrink-0",
											rower.athleteId !== pickedId && "invisible",
										)}
									/>
								</button>
							))}
						</fieldset>
					</section>
					<Label className="flex min-h-15 items-center gap-3 rounded-xl border px-3.5 py-2">
						<IconLock className="size-5 shrink-0 text-subtle-foreground" />
						<span className="flex flex-1 flex-col">
							<span className="text-[15px]">Lock seat</span>
							<span className="text-[13px] text-muted-foreground">
								Re-fill leaves it as it is.
							</span>
						</span>
						<Switch checked={isLocked} onCheckedChange={setIsLocked} />
					</Label>
					{seat.athleteId && (
						<Button type="button" variant="outline" onClick={onEmpty}>
							<IconTrash />
							Empty seat
						</Button>
					)}
				</div>
				<DrawerFooter className="border-t px-5 pt-3">
					<Button
						type="button"
						onClick={() =>
							onSave({ athleteId: pickedId ?? seat.athleteId, isLocked })
						}
					>
						Done
					</Button>
				</DrawerFooter>
			</DrawerContent>
		</Drawer>
	);
};
