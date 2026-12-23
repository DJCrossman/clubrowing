"use client";

import { useDroppable } from "@dnd-kit/core";
import {
	IconChevronRight,
	IconLock,
	IconStarFilled,
} from "@tabler/icons-react";
import { type ReactNode, useRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { seatName } from "@/lib/crews/crew-labels";
import type { CrewSeat } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { CrewDragHandle } from "./CrewDragHandle";

interface CrewSeatRowProps {
	crewBoatId: string;
	seat: CrewSeat;
	seatCount: number;
	isEditing: boolean;
	isLifted: boolean;
	/** The desktop seat menu, shown beside the row while it's being edited. */
	menu: ReactNode;
	onEdit: () => void;
	onEditEnd: () => void;
}

export const CrewSeatRow = ({
	crewBoatId,
	seat,
	seatCount,
	isEditing,
	isLifted,
	menu,
	onEdit,
	onEditEnd,
}: CrewSeatRowProps) => {
	const rowRef = useRef<HTMLDivElement>(null);
	const { setNodeRef, isOver } = useDroppable({
		id: `${crewBoatId}:${seat.seat}`,
		disabled: seat.isLocked,
	});
	const name = seatName({ seat: seat.seat, seatCount });

	return (
		<li
			ref={setNodeRef}
			className={cn(
				"border-t transition-opacity md:border-t-0",
				isLifted && "opacity-35",
			)}
		>
			<div
				ref={rowRef}
				className={cn(
					"flex min-h-13 items-center gap-1 pr-1.5 pl-3.5 md:rounded-lg md:border md:bg-background md:pr-1.5 md:pl-0.5",
					!seat.athleteId && "md:border-dashed",
					isEditing && "bg-input md:border-faint-foreground",
					isOver && "bg-input ring-2 ring-foreground ring-inset md:ring-1",
				)}
			>
				{seat.athleteId && seat.name && !seat.isLocked && (
					<CrewDragHandle
						athleteId={seat.athleteId}
						name={seat.name}
						className="order-last md:order-first"
					/>
				)}
				{(!seat.athleteId || seat.isLocked) && (
					<span aria-hidden="true" className="w-6 shrink-0 max-md:hidden" />
				)}
				<button
					type="button"
					aria-haspopup="dialog"
					aria-expanded={isEditing}
					aria-label={`${name}${seat.side ? `, ${seat.side}` : ""}: ${seat.name ?? "empty seat"}`}
					onClick={onEdit}
					className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:gap-2"
				>
					<span className="flex w-16 shrink-0 flex-col md:w-12">
						<span className="text-sm font-semibold md:text-[13px]">{name}</span>
						{seat.side && (
							<span className="text-xs text-muted-foreground capitalize md:text-[11px]">
								{seat.side}
							</span>
						)}
					</span>
					{seat.athleteId && (
						<>
							<Avatar className="size-8 md:size-7">
								<AvatarFallback className="bg-input text-xs font-bold md:text-[11px]">
									{seat.initials}
								</AvatarFallback>
							</Avatar>
							<span className="flex min-w-0 flex-1 items-center gap-1.5 md:flex-col md:items-start md:gap-0.5">
								<span className="truncate text-[15px] font-medium md:max-w-full md:text-sm">
									{seat.name}
								</span>
								{seat.isExperienced && (
									<span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-faint-foreground px-1.5 text-[11px] font-semibold text-subtle-foreground">
										<IconStarFilled className="size-2.5" />
										Experienced
									</span>
								)}
							</span>
						</>
					)}
					{!seat.athleteId && (
						<>
							<span
								aria-hidden="true"
								className="size-8 shrink-0 rounded-full border border-dashed border-faint-foreground md:size-7"
							/>
							<span
								className={cn(
									"min-w-0 flex-1 text-[15px] text-muted-foreground md:text-sm",
									isOver && "font-semibold text-foreground",
								)}
							>
								{isOver ? "Drop here" : "Empty seat"}
							</span>
						</>
					)}
					{seat.isLocked && (
						<IconLock
							role="img"
							aria-label="Locked"
							className="size-4 shrink-0 text-subtle-foreground md:size-3.5"
						/>
					)}
					{(!seat.athleteId || seat.isLocked) && (
						<IconChevronRight className="size-4.5 shrink-0 text-faint-foreground md:hidden" />
					)}
				</button>
			</div>
			{menu && (
				<Popover open onOpenChange={(open) => !open && onEditEnd()}>
					<PopoverContent
						anchor={rowRef}
						align="start"
						aria-label={`${name} options`}
						className="flex w-72 flex-col gap-0.5 p-1.5"
					>
						{menu}
					</PopoverContent>
				</Popover>
			)}
		</li>
	);
};
