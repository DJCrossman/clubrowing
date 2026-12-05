"use client";

import { IconChevronDown, IconPlus } from "@tabler/icons-react";
import { useId, useState } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { EventFormInput } from "@/schemas";
import { FragmentEditor } from "../FragmentEditor/FragmentEditor";
import { FragmentSplitDisplay } from "../FragmentSplitDisplay";

interface FragmentFieldsProps {
	status: "untouched" | "read" | "edited" | "failed";
	isReading: boolean;
	onEdit: () => void;
	onReread: () => void;
}

export const FragmentFields = ({
	status,
	isReading,
	onEdit,
	onReread,
}: FragmentFieldsProps) => {
	const labelId = useId();
	const [openIndex, setOpenIndex] = useState<number | null>(null);
	const { control } = useFormContext<EventFormInput>();
	const { fields, append, insert, remove } = useFieldArray({
		control,
		name: "workout.fragments",
	});
	const pieces = useWatch({ control, name: "workout.fragments" });

	return (
		<div className="space-y-2">
			<div className="flex min-h-9 items-center justify-between gap-2">
				<h3
					id={labelId}
					className="text-[13px] font-semibold text-subtle-foreground"
				>
					Intervals
				</h3>
				{isReading && (
					<output className="text-xs text-muted-foreground">
						Reading the description…
					</output>
				)}
				{!isReading && status === "read" && (
					<span className="text-xs text-muted-foreground">
						{fields.length > 0
							? "Read from the description"
							: "None found in the description"}
					</span>
				)}
				{!isReading && status === "edited" && (
					<span className="flex items-center gap-2">
						<span className="text-xs text-muted-foreground">
							Edited by hand
						</span>
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => {
								setOpenIndex(null);
								onReread();
							}}
						>
							Re-read
						</Button>
					</span>
				)}
			</div>
			{!isReading && status === "failed" && (
				<div
					role="alert"
					className="flex items-center gap-2.5 rounded-lg bg-warning-tint py-2 pr-2.5 pl-3 text-[13px] leading-[18px] text-warning"
				>
					<span className="flex-1">
						Couldn't read the description, so these intervals weren't changed.
					</span>
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="text-warning"
						onClick={() => {
							setOpenIndex(null);
							onReread();
						}}
					>
						Try again
					</Button>
				</div>
			)}
			{isReading && (
				<div aria-hidden className="divide-y rounded-xl border">
					{["w-[52%]", "w-[44%]", "w-[58%]"].map((width) => (
						<div key={width} className="flex h-12 items-center px-3.5 md:h-11">
							<Skeleton className={cn("h-2.5 rounded-full", width)} />
						</div>
					))}
				</div>
			)}
			{!isReading && fields.length === 0 && (
				<p className="rounded-xl border border-dashed border-input p-3.5 text-sm text-muted-foreground">
					No intervals yet. Add them if this session has set intervals.
				</p>
			)}
			{!isReading && fields.length > 0 && (
				<ol
					aria-labelledby={labelId}
					className="divide-y overflow-hidden rounded-xl border"
				>
					{fields.map((field, index) => (
						<li
							key={field.id}
							className={cn(openIndex === index && "bg-muted/40")}
						>
							<button
								type="button"
								aria-expanded={openIndex === index}
								onClick={() => setOpenIndex(openIndex === index ? null : index)}
								className="flex min-h-12 w-full items-center gap-2 pr-3 pl-3.5 text-left hover:bg-muted/50 md:min-h-11"
							>
								{fields.length > 1 && (
									<span className="w-[18px] shrink-0 text-xs tabular-nums text-muted-foreground">
										{index + 1}
									</span>
								)}
								<FragmentSplitDisplay fragment={pieces[index] ?? field} />
								<IconChevronDown
									aria-hidden
									className={cn(
										"size-[18px] shrink-0 text-muted-foreground transition-transform",
										openIndex === index && "rotate-180",
									)}
								/>
							</button>
							{openIndex === index && (
								<FragmentEditor
									index={index}
									onEdit={onEdit}
									onRemove={() => {
										remove(index);
										setOpenIndex(null);
										onEdit();
									}}
									onDuplicate={() => {
										insert(index + 1, { ...pieces[index] });
										setOpenIndex(index + 1);
										onEdit();
									}}
									onDone={() => setOpenIndex(null)}
								/>
							)}
						</li>
					))}
				</ol>
			)}
			{!isReading && (
				<Button
					type="button"
					variant="outline"
					className="w-full"
					onClick={() => {
						append({
							...(pieces.at(-1) ?? { relativeTo: null, relativeSplitMs: null }),
						});
						setOpenIndex(fields.length);
						onEdit();
					}}
				>
					<IconPlus />
					Add interval
				</Button>
			)}
		</div>
	);
};
