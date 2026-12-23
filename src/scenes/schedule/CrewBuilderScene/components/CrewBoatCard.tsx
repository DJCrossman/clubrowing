import type { ReactNode } from "react";
import { boatClass } from "@/lib/crews/crew-labels";
import type { CrewBoat } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { CrewSeatRow } from "./CrewSeatRow";
import { CrewWarning } from "./CrewWarning";

interface CrewBoatCardProps {
	boat: CrewBoat;
	/** The seat being edited in this boat, if any. */
	editingSeat: number | null;
	liftedAthleteId: string | null;
	/** The desktop seat menu for the seat being edited. */
	seatMenu: ReactNode;
	onEditSeat: (seat: number) => void;
	onEditEnd: () => void;
}

export const CrewBoatCard = ({
	boat,
	editingSeat,
	liftedAthleteId,
	seatMenu,
	onEditSeat,
	onEditEnd,
}: CrewBoatCardProps) => {
	const { code, description } = boatClass(boat);
	const filled = boat.seats.filter(({ athleteId }) => athleteId).length;
	const headingId = `crew-boat-${boat.crewBoatId}`;

	return (
		<section
			aria-labelledby={headingId}
			className="flex min-w-0 flex-col rounded-xl border bg-card md:flex-[1_1_260px] md:gap-2.5 md:p-3"
		>
			<div className="flex items-center gap-3 px-3.5 py-3 md:gap-2.5 md:p-0">
				<span
					aria-hidden="true"
					className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-input text-[15px] font-bold md:size-9 md:text-[13px]"
				>
					{code}
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5 md:gap-0">
					<h2
						id={headingId}
						className="truncate text-[17px] font-semibold md:text-[15px]"
					>
						{boat.name}
					</h2>
					<span className="text-[13px] text-muted-foreground md:text-xs">
						{description}
					</span>
				</span>
				<span
					className={cn(
						"text-[15px] font-semibold tabular-nums md:text-sm",
						filled === boat.seats.length && "text-muted-foreground",
						filled < boat.seats.length && "text-warning",
					)}
				>
					{filled}/{boat.seats.length}
				</span>
			</div>
			{(boat.warnings.seatsEmpty > 0 ||
				boat.warnings.noExperienced ||
				boat.warnings.noCox) && (
				<ul
					aria-label={`${boat.name} warnings`}
					className="flex flex-wrap gap-1.5 px-3.5 pb-2.5 md:p-0"
				>
					{boat.warnings.seatsEmpty > 0 && (
						<CrewWarning>
							{boat.warnings.seatsEmpty}{" "}
							{boat.warnings.seatsEmpty === 1 ? "seat empty" : "seats empty"}
						</CrewWarning>
					)}
					{boat.warnings.noExperienced && (
						<CrewWarning>No experienced rower</CrewWarning>
					)}
					{boat.warnings.noCox && <CrewWarning>No cox</CrewWarning>}
				</ul>
			)}
			<ol
				aria-label={`${boat.name} seats, stroke to bow`}
				className="flex flex-col md:gap-1.5"
			>
				{[
					...boat.seats.filter(({ seat }) => seat !== 0).reverse(),
					...boat.seats.filter(({ seat }) => seat === 0),
				].map((seat) => (
					<CrewSeatRow
						key={seat.seat}
						crewBoatId={boat.crewBoatId}
						seat={seat}
						seatCount={boat.seatCount}
						isEditing={editingSeat === seat.seat}
						isLifted={!!seat.athleteId && seat.athleteId === liftedAthleteId}
						menu={editingSeat === seat.seat && seatMenu}
						onEdit={() => onEditSeat(seat.seat)}
						onEditEnd={onEditEnd}
					/>
				))}
			</ol>
		</section>
	);
};
