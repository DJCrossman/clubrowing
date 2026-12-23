"use client";

import { IconSparkles } from "@tabler/icons-react";
import { useState } from "react";
import { SectionLabel } from "@/components/drawer-details";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { boatClass } from "@/lib/crews/crew-labels";
import type { CrewAvailableBoat } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";

interface CrewBoatPickerProps {
	/** The session's boats first, then every other boat in the club. */
	boats: CrewAvailableBoat[];
	initialBoatIds: string[];
	goingCount: number;
	isSaving: boolean;
	/** The session already has boats, so the coach can save or step back without re-filling. */
	hasCrews: boolean;
	onAutoFill: (boatIds: string[]) => void;
	onSave: (boatIds: string[]) => void;
	onCancel: () => void;
}

export const CrewBoatPicker = ({
	boats,
	initialBoatIds,
	goingCount,
	isSaving,
	hasCrews,
	onAutoFill,
	onSave,
	onCancel,
}: CrewBoatPickerProps) => {
	const [boatIds, setBoatIds] = useState(initialBoatIds);
	const seatTotal = boats
		.filter(({ boatId }) => boatIds.includes(boatId))
		.reduce(
			(total, { seatCount, hasCox }) => total + seatCount + (hasCox ? 1 : 0),
			0,
		);
	const spare = seatTotal - goingCount;

	return (
		<div className="flex flex-1 flex-col md:flex-row md:items-start md:gap-5">
			<section
				aria-labelledby="crew-boats-heading"
				className="flex flex-col gap-3 px-4 pt-4 pb-5 md:max-w-115 md:flex-[1_1_380px] md:rounded-xl md:border md:bg-card md:p-4"
			>
				<div className="flex items-baseline justify-between gap-2">
					<span id="crew-boats-heading">
						<SectionLabel>Boats for this session</SectionLabel>
					</span>
					<span className="text-[13px] text-muted-foreground tabular-nums">
						{boatIds.length} picked
					</span>
				</div>
				<ul
					aria-labelledby="crew-boats-heading"
					className="flex flex-col gap-2 md:gap-1"
				>
					{boats.map((boat) => (
						<li key={boat.boatId}>
							<Label
								className={cn(
									"flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border bg-card px-3.5 py-3 md:min-h-12 md:rounded-lg md:border-transparent md:bg-transparent md:px-2.5 md:py-1.5",
									boatIds.includes(boat.boatId) &&
										"border-faint-foreground md:bg-input/50",
								)}
							>
								<Checkbox
									checked={boatIds.includes(boat.boatId)}
									onCheckedChange={(checked) =>
										setBoatIds((current) =>
											checked
												? [...current, boat.boatId]
												: current.filter((boatId) => boatId !== boat.boatId),
										)
									}
								/>
								<span
									aria-hidden="true"
									className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-input text-[15px] font-bold md:size-9 md:text-[13px]"
								>
									{boatClass(boat).code}
								</span>
								<span className="flex min-w-0 flex-1 flex-col gap-0.5 md:gap-0">
									<span className="truncate text-[17px] font-semibold md:text-sm">
										{boat.name}
									</span>
									<span className="truncate text-sm text-muted-foreground md:text-xs">
										{boatClass(boat).description}
									</span>
								</span>
								<span className="flex shrink-0 flex-col items-end gap-0.5 md:flex-row md:items-baseline md:gap-1.5">
									<span className="text-[17px] font-semibold tabular-nums md:text-sm">
										{boat.seatCount + (boat.hasCox ? 1 : 0)}
									</span>
									<span className="text-xs text-muted-foreground">
										{boat.seatCount + (boat.hasCox ? 1 : 0) === 1 && "seat"}
										{boat.seatCount + (boat.hasCox ? 1 : 0) > 1 && "seats"}
									</span>
								</span>
							</Label>
						</li>
					))}
				</ul>
			</section>
			<div className="sticky bottom-(--mobile-nav-height) mt-auto flex flex-col gap-2.5 border-t bg-background px-4 pt-3 pb-4 md:static md:mt-0 md:flex-[1_1_280px] md:rounded-xl md:border md:bg-card md:p-4">
				<output className="flex items-center gap-3">
					<span className="text-[15px] font-semibold tabular-nums">
						Seats {seatTotal} · Going {goingCount}
					</span>
					<span
						className={cn(
							"ml-auto text-[13px] tabular-nums",
							spare === 0 && "text-success",
							spare > 0 && "text-muted-foreground",
							spare < 0 && "text-warning",
						)}
					>
						{spare === 0 && "Every seat filled"}
						{spare > 0 && `${spare} ${spare === 1 ? "seat" : "seats"} to spare`}
						{spare < 0 && `${-spare} not in a boat`}
					</span>
				</output>
				<p className="text-[13px] leading-[18px] text-muted-foreground">
					Auto-fill seats everyone who said Going. You can move anyone after.
				</p>
				<Button
					type="button"
					disabled={boatIds.length === 0 || isSaving}
					onClick={() => onAutoFill(boatIds)}
				>
					<IconSparkles />
					Auto-fill crews
				</Button>
				{hasCrews && (
					<div className="flex gap-2">
						<Button
							type="button"
							variant="outline"
							className="flex-1"
							disabled={isSaving}
							onClick={onCancel}
						>
							Cancel
						</Button>
						<Button
							type="button"
							variant="outline"
							className="flex-1"
							disabled={isSaving}
							onClick={() => onSave(boatIds)}
						>
							Save boats
						</Button>
					</div>
				)}
			</div>
		</div>
	);
};
