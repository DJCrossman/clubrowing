"use client";

import {
	IconChevronLeft,
	IconChevronRight,
	IconPlus,
	IconTrash,
} from "@tabler/icons-react";
import type { DateTime } from "luxon";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { routes } from "@/lib/routes";
import { formatWeekRange } from "@/lib/schedule/week";

interface TrainingWeekToolbarProps {
	weekStart: DateTime;
	invalidRowCount: number;
	isDirty: boolean;
	selectedCount: number;
	isSaving: boolean;
	onChangeWeek: (weekStart: DateTime) => void;
	onAddRow: () => void;
	onRemoveSelected: () => void;
	onSave: () => void;
}

export const TrainingWeekToolbar = ({
	weekStart,
	invalidRowCount,
	isDirty,
	selectedCount,
	isSaving,
	onChangeWeek,
	onAddRow,
	onRemoveSelected,
	onSave,
}: TrainingWeekToolbarProps) => (
	<header className="flex shrink-0 flex-col gap-1.5">
		<a
			href={routes.schedule.list({ week: weekStart })}
			className="inline-flex h-11 items-center gap-0.5 self-start pr-2 text-base font-medium text-foreground md:h-8 md:text-sm"
		>
			<IconChevronLeft className="size-5" />
			Schedule
		</a>
		<div className="flex flex-wrap items-center justify-between gap-3">
			<div className="flex flex-wrap items-center gap-3.5">
				<Heading as="h1">Bulk edit training</Heading>
				<div className="flex items-center gap-1 max-md:w-full max-md:gap-2">
					<Button
						variant="outline"
						size="icon"
						className="md:size-control-sm"
						onClick={() => onChangeWeek(weekStart.minus({ weeks: 1 }))}
						aria-label="Previous week"
					>
						<IconChevronLeft />
					</Button>
					<span className="flex-1 text-center text-[15px] text-muted-foreground tabular-nums md:min-w-40 md:flex-none md:text-sm">
						{formatWeekRange(weekStart)}
					</span>
					<Button
						variant="outline"
						size="icon"
						className="md:size-control-sm"
						onClick={() => onChangeWeek(weekStart.plus({ weeks: 1 }))}
						aria-label="Next week"
					>
						<IconChevronRight />
					</Button>
				</div>
			</div>
			<div className="flex flex-wrap items-center gap-2">
				{invalidRowCount > 0 && (
					<span className="text-sm text-destructive">
						{invalidRowCount} incomplete{" "}
						{invalidRowCount === 1 ? "row" : "rows"}
					</span>
				)}
				{invalidRowCount === 0 && isDirty && (
					<span className="text-sm text-muted-foreground">Unsaved changes</span>
				)}
				<Button
					variant="outline"
					className="md:h-control-sm md:px-3"
					onClick={onAddRow}
				>
					<IconPlus />
					Add row
				</Button>
				<Button
					variant="outline"
					className="md:h-control-sm md:px-3"
					onClick={onRemoveSelected}
					disabled={selectedCount === 0}
				>
					<IconTrash />
					Remove ({selectedCount})
				</Button>
				<Button
					className="md:h-control-sm md:px-3"
					onClick={onSave}
					disabled={!isDirty || isSaving}
				>
					{isSaving ? "Saving..." : "Save week"}
				</Button>
				<Button
					variant="ghost"
					className="md:h-control-sm md:px-3"
					render={<a href={routes.schedule.list({ week: weekStart })}>Done</a>}
				/>
			</div>
		</div>
	</header>
);
