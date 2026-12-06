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
			className="inline-flex h-8 items-center gap-0.5 self-start pr-2 text-sm font-medium text-muted-foreground hover:text-foreground"
		>
			<IconChevronLeft className="size-5" />
			Schedule
		</a>
		<div className="flex flex-wrap items-center justify-between gap-3">
			<div className="flex flex-wrap items-center gap-3.5">
				<Heading as="h1">Bulk edit training</Heading>
				<div className="flex items-center gap-1">
					<Button
						variant="outline"
						size="icon-sm"
						onClick={() => onChangeWeek(weekStart.minus({ weeks: 1 }))}
						aria-label="Previous week"
					>
						<IconChevronLeft />
					</Button>
					<span className="min-w-40 text-center text-sm text-muted-foreground tabular-nums">
						{formatWeekRange(weekStart)}
					</span>
					<Button
						variant="outline"
						size="icon-sm"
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
				<Button variant="outline" size="sm" onClick={onAddRow}>
					<IconPlus />
					Add row
				</Button>
				<Button
					variant="outline"
					size="sm"
					onClick={onRemoveSelected}
					disabled={selectedCount === 0}
				>
					<IconTrash />
					Remove ({selectedCount})
				</Button>
				<Button size="sm" onClick={onSave} disabled={!isDirty || isSaving}>
					{isSaving ? "Saving..." : "Save week"}
				</Button>
				<Button
					variant="ghost"
					size="sm"
					render={<a href={routes.schedule.list({ week: weekStart })}>Done</a>}
				/>
			</div>
		</div>
	</header>
);
