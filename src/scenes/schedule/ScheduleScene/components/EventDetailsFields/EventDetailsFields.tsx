"use client";

import { ChevronDownIcon } from "lucide-react";
import { DateTime } from "luxon";
import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useDrawerContentContainer } from "@/components/ui/drawer";
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { EventFormInput } from "@/schemas";

export const EventDetailsFields = () => {
	const drawerContainer = useDrawerContentContainer();
	const [isDateOpen, setIsDateOpen] = useState(false);
	const { control, watch } = useFormContext<EventFormInput>();
	const [type, allDay, audience] = watch(["type", "allDay", "audience"]);

	return (
		<>
			<FormField
				control={control}
				name="title"
				render={({ field }) => (
					<FormItem>
						<FormLabel isRequired>Title</FormLabel>
						<FormControl>
							<Input placeholder="Morning row" {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-3">
				<FormField
					control={control}
					name="date"
					render={({ field }) => {
						const selected = DateTime.fromISO(field.value);
						return (
							<FormItem>
								<FormLabel isRequired>Date</FormLabel>
								<Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
									<FormControl>
										<PopoverTrigger
											render={
												<Button
													type="button"
													variant="outline"
													className="w-full justify-between text-base font-normal md:text-sm dark:bg-background [&_svg]:text-muted-foreground"
												/>
											}
										>
											{selected.isValid
												? selected.toLocaleString(DateTime.DATE_HUGE)
												: "Select date"}
											<ChevronDownIcon />
										</PopoverTrigger>
									</FormControl>
									<PopoverContent
										className="w-auto overflow-hidden p-0"
										align="start"
										container={drawerContainer ?? undefined}
									>
										<Calendar
											mode="single"
											captionLayout="dropdown"
											selected={
												selected.isValid ? selected.toJSDate() : undefined
											}
											defaultMonth={
												selected.isValid ? selected.toJSDate() : undefined
											}
											onSelect={(day) => {
												if (day) {
													field.onChange(DateTime.fromJSDate(day).toISODate());
												}
												setIsDateOpen(false);
											}}
										/>
									</PopoverContent>
								</Popover>
								<FormMessage />
							</FormItem>
						);
					}}
				/>
				<FormField
					control={control}
					name="allDay"
					render={({ field }) => (
						<FormItem className="flex min-h-11 items-center justify-between gap-2.5 md:h-control md:min-h-0 md:flex-row-reverse md:justify-end md:px-1">
							<FormLabel className="text-[15px] font-normal text-foreground md:text-sm">
								All day
							</FormLabel>
							<FormControl>
								<Switch
									checked={field.value}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
			</div>
			<div hidden={allDay} className="grid grid-cols-2 gap-4">
				<FormField
					control={control}
					name="startTime"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>Start</FormLabel>
							<FormControl>
								<Input type="time" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="endTime"
					render={({ field }) => (
						<FormItem>
							<FormLabel>End</FormLabel>
							<FormControl>
								<Input type="time" {...field} />
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
			<FormField
				control={control}
				name="location"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Location</FormLabel>
						<FormControl>
							<Input placeholder="Boathouse" {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<FormField
				control={control}
				name="audience"
				render={({ field }) => (
					<FormItem>
						<FormLabel isRequired>Audience</FormLabel>
						<FormControl>
							<ToggleGroup
								variant="outline"
								value={field.value ? [field.value] : []}
								onValueChange={(values) => {
									const value = values[0];
									if (value) field.onChange(value);
								}}
								className="w-full"
							>
								<ToggleGroupItem value="club">Club-wide</ToggleGroupItem>
								<ToggleGroupItem value="groups">Groups</ToggleGroupItem>
							</ToggleGroup>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<FormField
				control={control}
				name="groupIds"
				render={({ field }) => (
					<FormItem hidden={audience !== "groups"}>
						<FormLabel isRequired>Groups</FormLabel>
						<FormControl>
							<MultiSelect
								creatable
								value={field.value.map((groupId) => ({
									value: groupId,
									label: groupId,
								}))}
								onChange={(options) =>
									field.onChange(options.map(({ value }) => value))
								}
							/>
						</FormControl>
						<FormDescription className="text-xs">
							Type a group and press Enter
						</FormDescription>
						<FormMessage />
					</FormItem>
				)}
			/>
			<div hidden={type !== "volunteer"} className="grid gap-3 md:grid-cols-2">
				<FormField
					control={control}
					name="volunteerSpots"
					render={({ field }) => (
						<FormItem>
							<FormLabel isRequired>Volunteer spots</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={1}
									step={1}
									placeholder="e.g. 2"
									value={field.value ?? ""}
									onChange={(event) =>
										field.onChange(
											event.target.value === ""
												? null
												: Number(event.target.value),
										)
									}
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
				name="description"
				render={({ field }) => (
					<FormItem>
						<FormLabel>Notes</FormLabel>
						<FormControl>
							<Textarea placeholder="Anything people should know" {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</>
	);
};
