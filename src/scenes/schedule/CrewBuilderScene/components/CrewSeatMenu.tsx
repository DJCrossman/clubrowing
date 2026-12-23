"use client";

import { IconLock, IconTrash } from "@tabler/icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { seatName } from "@/lib/crews/crew-labels";
import type { CrewRower, CrewSeat } from "@/lib/trpc/types";
import type { SeatedRower } from "./CrewSeatSheet";

interface CrewSeatMenuProps {
	boatName: string;
	seat: CrewSeat;
	seatCount: number;
	notInBoat: CrewRower[];
	seatedRowers: SeatedRower[];
	onPick: (athleteId: string) => void;
	onLockChange: (isLocked: boolean) => void;
	onEmpty: () => void;
}

// The desktop seat menu: each pick, the lock and Empty seat apply at once.
export const CrewSeatMenu = ({
	boatName,
	seat,
	seatCount,
	notInBoat,
	seatedRowers,
	onPick,
	onLockChange,
	onEmpty,
}: CrewSeatMenuProps) => (
	<>
		<div className="flex flex-col px-2 pt-1.5 pb-2">
			<span className="text-sm font-semibold">
				{seatName({ seat: seat.seat, seatCount })}
				{seat.side && <span className="capitalize"> · {seat.side}</span>}
			</span>
			<span className="text-xs text-muted-foreground">
				{boatName} · {seat.name ?? "Empty seat"}
			</span>
		</div>
		<Command className="rounded-lg border bg-transparent">
			<CommandInput
				placeholder={
					seat.name ? `Swap ${seat.name} with…` : "Put someone here…"
				}
				aria-label={
					seat.name
						? `Search rowers to swap with ${seat.name}`
						: "Search rowers"
				}
			/>
			<CommandList className="max-h-64">
				<CommandEmpty>No one found.</CommandEmpty>
				{notInBoat.length > 0 && (
					<CommandGroup heading="Not in a boat">
						{notInBoat.map((rower) => (
							<CommandItem
								key={rower.athleteId}
								value={`${rower.name} ${rower.athleteId}`}
								onSelect={() => onPick(rower.athleteId)}
							>
								<Avatar className="size-6">
									<AvatarFallback className="bg-input text-[10px] font-bold">
										{rower.initials}
									</AvatarFallback>
								</Avatar>
								<span className="min-w-0 flex-1 truncate">{rower.name}</span>
								{rower.rsvp === "maybe" && (
									<span className="rounded-sm bg-warning-tint px-1.5 text-[11px] font-semibold text-warning">
										Maybe
									</span>
								)}
							</CommandItem>
						))}
					</CommandGroup>
				)}
				{seatedRowers.length > 0 && (
					<CommandGroup heading="In a boat · picking one swaps">
						{seatedRowers.map((rower) => (
							<CommandItem
								key={rower.athleteId}
								value={`${rower.name} ${rower.athleteId}`}
								disabled={rower.isLocked}
								onSelect={() => onPick(rower.athleteId)}
							>
								<Avatar className="size-6">
									<AvatarFallback className="bg-input text-[10px] font-bold">
										{rower.initials}
									</AvatarFallback>
								</Avatar>
								<span className="min-w-0 flex-1 truncate">{rower.name}</span>
								<span className="text-xs whitespace-nowrap text-muted-foreground">
									{rower.place}
								</span>
								{rower.isLocked && (
									<IconLock
										role="img"
										aria-label="Locked"
										className="size-3.5"
									/>
								)}
							</CommandItem>
						))}
					</CommandGroup>
				)}
			</CommandList>
		</Command>
		<Label className="flex h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm hover:bg-accent">
			<IconLock className="size-4 text-subtle-foreground" />
			<span className="flex-1">Lock seat</span>
			<Switch checked={seat.isLocked} onCheckedChange={onLockChange} />
		</Label>
		{seat.athleteId && (
			<>
				<div aria-hidden="true" className="my-1 h-px bg-border" />
				<button
					type="button"
					onClick={onEmpty}
					className="flex h-9 items-center gap-2 rounded-sm px-2 text-left text-sm hover:bg-accent"
				>
					<IconTrash className="size-4 text-subtle-foreground" />
					Empty seat
				</button>
			</>
		)}
	</>
);
