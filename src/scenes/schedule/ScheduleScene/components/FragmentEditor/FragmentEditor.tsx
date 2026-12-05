"use client";

import { IconMinus, IconPlus } from "@tabler/icons-react";
import { useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { EventFormInput } from "@/schemas";

interface FragmentEditorProps {
	index: number;
	onEdit: () => void;
	onRemove: () => void;
	onDuplicate: () => void;
	onDone: () => void;
}

export const FragmentEditor = ({
	index,
	onEdit,
	onRemove,
	onDuplicate,
	onDone,
}: FragmentEditorProps) => {
	const { control, setValue } = useFormContext<EventFormInput>();
	const [elapsedTime, distance, relativeTo, relativeSplitMs, workoutType] =
		useWatch({
			control,
			name: [
				`workout.fragments.${index}.elapsedTime`,
				`workout.fragments.${index}.distance`,
				`workout.fragments.${index}.relativeTo`,
				`workout.fragments.${index}.relativeSplitMs`,
				"workout.workoutType",
			],
		});
	const isOpen = useWatch({
		control,
		name: `workout.fragments.${index}.isOpen`,
	});
	const isTimed =
		typeof elapsedTime === "number" ||
		(typeof distance !== "number" && workoutType === "time");
	const measuredBy = isTimed ? "time" : "distance";

	return (
		<div className="flex flex-col gap-3 px-3.5 pt-1 pb-3.5">
			<div className="grid gap-1.5">
				<p className="text-xs font-semibold text-subtle-foreground">
					Measured by
				</p>
				<ToggleGroup
					variant="outline"
					aria-label="Measured by"
					value={[measuredBy]}
					onValueChange={(values) => {
						const value = values[0];
						if (!value) return;
						setValue(
							`workout.fragments.${index}.elapsedTime`,
							value === "time" ? 0 : undefined,
							{ shouldDirty: true },
						);
						setValue(
							`workout.fragments.${index}.distance`,
							value === "distance" ? 0 : undefined,
							{ shouldDirty: true },
						);
						onEdit();
					}}
					className="w-full"
				>
					<ToggleGroupItem value="distance">Distance</ToggleGroupItem>
					<ToggleGroupItem value="time">Time</ToggleGroupItem>
				</ToggleGroup>
			</div>
			<div className="grid grid-cols-2 gap-2.5">
				{measuredBy === "distance" && (
					<FormField
						control={control}
						name={`workout.fragments.${index}.distance`}
						render={({ field }) => (
							<FormItem>
								<FormLabel className="text-xs">Distance (m)</FormLabel>
								<FormControl>
									<Input
										type="number"
										min={0}
										step={1}
										placeholder="e.g. 1000"
										value={field.value || ""}
										onChange={(event) => {
											field.onChange(Math.round(Number(event.target.value)));
											onEdit();
										}}
										onBlur={field.onBlur}
										name={field.name}
										ref={field.ref}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				)}
				{measuredBy === "time" && (
					<>
						<FormField
							control={control}
							name={`workout.fragments.${index}.elapsedTime`}
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-xs">Minutes</FormLabel>
									<FormControl>
										<Input
											type="number"
											min={0}
											step={1}
											placeholder="0"
											value={
												field.value ? Math.floor(field.value / 60_000) : ""
											}
											onChange={(event) => {
												field.onChange(
													Math.round(Number(event.target.value)) * 60_000 +
														((field.value ?? 0) % 60_000),
												);
												onEdit();
											}}
											onBlur={field.onBlur}
											name={field.name}
											ref={field.ref}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={control}
							name={`workout.fragments.${index}.elapsedTime`}
							render={({ field }) => (
								<FormItem>
									<FormLabel className="text-xs">Seconds</FormLabel>
									<FormControl>
										<Input
											type="number"
											min={0}
											max={59}
											step={1}
											placeholder="0"
											value={
												field.value
													? Math.round((field.value % 60_000) / 1000)
													: ""
											}
											onChange={(event) => {
												field.onChange(
													Math.floor((field.value ?? 0) / 60_000) * 60_000 +
														Math.round(Number(event.target.value)) * 1000,
												);
												onEdit();
											}}
											onBlur={field.onBlur}
											name={field.name}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</>
				)}
				<FormField
					control={control}
					name={`workout.fragments.${index}.isOpen`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className="text-xs">Open rate</FormLabel>
							<div className="flex h-control items-center">
								<FormControl>
									<Switch
										aria-label="Open rate"
										checked={field.value ?? false}
										onCheckedChange={(checked) => {
											field.onChange(checked);
											if (checked)
												setValue(`workout.fragments.${index}.rate`, null, {
													shouldDirty: true,
												});
											onEdit();
										}}
									/>
								</FormControl>
							</div>
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name={`workout.fragments.${index}.rate`}
					render={({ field }) => (
						<FormItem>
							<FormLabel className="text-xs">Rate (spm)</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={0}
									step={1}
									placeholder={isOpen ? "Open" : "None"}
									disabled={isOpen}
									value={field.value ?? ""}
									onChange={(event) => {
										field.onChange(
											event.target.value === ""
												? undefined
												: Math.round(Number(event.target.value)),
										);
										onEdit();
									}}
									onBlur={field.onBlur}
									name={field.name}
									ref={field.ref}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
			<FormField
				control={control}
				name={`workout.fragments.${index}.relativeTo`}
				render={({ field }) => (
					<FormItem>
						<FormLabel className="text-xs">Split against</FormLabel>
						<FormControl>
							<ToggleGroup
								variant="outline"
								aria-label="Split against"
								value={[field.value ?? "none"]}
								onValueChange={(values) => {
									const value = values[0];
									if (!value) return;
									field.onChange(value === "none" ? null : value);
									setValue(
										`workout.fragments.${index}.relativeSplitMs`,
										value === "none" ? null : (relativeSplitMs ?? 0),
										{ shouldDirty: true },
									);
									onEdit();
								}}
								className="w-full"
							>
								<ToggleGroupItem value="2K">2K</ToggleGroupItem>
								<ToggleGroupItem value="6K">6K</ToggleGroupItem>
								<ToggleGroupItem value="none">No split</ToggleGroupItem>
							</ToggleGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			{relativeSplitMs != null && (
				<div className="grid gap-1.5">
					<p className="text-xs font-semibold text-subtle-foreground">
						Split per 500 m
					</p>
					<div className="flex items-center gap-2">
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="One second faster"
							onClick={() => {
								setValue(
									`workout.fragments.${index}.relativeSplitMs`,
									relativeSplitMs - 1000,
									{ shouldDirty: true },
								);
								onEdit();
							}}
						>
							<IconMinus />
						</Button>
						<span className="flex h-control flex-1 items-center justify-center rounded-lg border border-input bg-background text-base font-semibold tabular-nums md:w-24 md:flex-none md:text-[15px]">
							{`${relativeTo}${relativeSplitMs < 0 ? "−" : "+"}${Math.abs(relativeSplitMs) / 1000}"`}
						</span>
						<Button
							type="button"
							variant="outline"
							size="icon"
							aria-label="One second slower"
							onClick={() => {
								setValue(
									`workout.fragments.${index}.relativeSplitMs`,
									relativeSplitMs + 1000,
									{ shouldDirty: true },
								);
								onEdit();
							}}
						>
							<IconPlus />
						</Button>
					</div>
					<span aria-live="polite" className="text-xs text-muted-foreground">
						{relativeSplitMs === 0 && `${relativeTo} pace`}
						{relativeSplitMs > 0 &&
							`${relativeSplitMs / 1000}" slower than ${relativeTo} pace`}
						{relativeSplitMs < 0 &&
							`${-relativeSplitMs / 1000}" faster than ${relativeTo} pace`}
					</span>
				</div>
			)}
			<div className="flex items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					className="text-destructive"
					onClick={onRemove}
				>
					Remove
				</Button>
				<Button type="button" variant="outline" onClick={onDuplicate}>
					Duplicate
				</Button>
				<Button
					type="button"
					variant="outline"
					className="ml-auto"
					onClick={onDone}
				>
					Done
				</Button>
			</div>
		</div>
	);
};
