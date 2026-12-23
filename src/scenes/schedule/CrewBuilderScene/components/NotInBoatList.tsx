"use client";

import { useDroppable } from "@dnd-kit/core";
import { IconPlus } from "@tabler/icons-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { CrewRower } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { CrewDragHandle } from "./CrewDragHandle";

export const NOT_IN_BOAT_DROP_ID = "not-in-boat";

interface NotInBoatListProps {
	rowers: CrewRower[];
	liftedAthleteId: string | null;
	onAddBoat: () => void;
}

export const NotInBoatList = ({
	rowers,
	liftedAthleteId,
	onAddBoat,
}: NotInBoatListProps) => {
	const { setNodeRef, isOver } = useDroppable({ id: NOT_IN_BOAT_DROP_ID });

	return (
		<section
			ref={setNodeRef}
			aria-labelledby="not-in-boat-heading"
			className={cn(
				"flex min-w-0 flex-col gap-2.5 rounded-xl border border-dashed border-faint-foreground px-3.5 py-3 md:max-w-70 md:flex-[1_1_220px] md:p-3",
				isOver && "border-solid border-foreground bg-input/40",
			)}
		>
			<div className="flex flex-col gap-0.5">
				<h2
					id="not-in-boat-heading"
					className="text-[17px] font-semibold md:text-[15px]"
				>
					Not in a boat{" "}
					<span className="text-muted-foreground tabular-nums">
						{rowers.length}
					</span>
				</h2>
				<span className="text-[13px] text-muted-foreground md:text-xs">
					<span className="md:hidden">
						Drag someone into a seat, or add a boat.
					</span>
					<span className="max-md:hidden">Add a boat or move someone.</span>
				</span>
			</div>
			{rowers.length > 0 && (
				<ul
					aria-label="Not in a boat"
					className="flex flex-col gap-2.5 md:gap-1.5"
				>
					{rowers.map((rower) => (
						<li
							key={rower.athleteId}
							className={cn(
								"flex items-center gap-3 transition-opacity md:min-h-13 md:gap-2 md:rounded-lg md:border md:bg-card md:pr-2.5 md:pl-0.5",
								rower.athleteId === liftedAthleteId && "opacity-35",
							)}
						>
							<CrewDragHandle
								athleteId={rower.athleteId}
								name={rower.name}
								className="order-last md:order-first"
							/>
							<Avatar className="size-8 md:size-7">
								<AvatarFallback className="bg-input text-xs font-bold md:text-[11px]">
									{rower.initials}
								</AvatarFallback>
							</Avatar>
							<span className="min-w-0 flex-1 truncate text-[15px] font-medium md:text-sm">
								{rower.name}
							</span>
							{rower.rsvp === "maybe" && (
								<span className="rounded-sm bg-warning-tint px-2 py-0.5 text-xs font-semibold text-warning md:text-[11px]">
									Maybe
								</span>
							)}
						</li>
					))}
				</ul>
			)}
			<Button type="button" variant="outline" onClick={onAddBoat}>
				<IconPlus />
				Add a boat
			</Button>
		</section>
	);
};
