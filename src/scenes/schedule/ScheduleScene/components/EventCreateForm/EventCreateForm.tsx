"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DrawerFooter } from "@/components/ui/drawer";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { EVENT_TYPE_LABELS } from "@/lib/schedule/event-labels";
import { cn } from "@/lib/utils";
import {
	type CreateEvent,
	type EventFormInput,
	EventTypes,
	eventFormSchema,
} from "@/schemas";
import { EventCreateHeader } from "../EventCreateHeader/EventCreateHeader";
import { EventDetailsFields } from "../EventDetailsFields/EventDetailsFields";
import {
	type ReadWorkoutDescription,
	WorkoutFields,
} from "../WorkoutFields/WorkoutFields";

const EVENT_FIELDS = [
	"type",
	"title",
	"description",
	"date",
	"allDay",
	"startTime",
	"endTime",
	"location",
	"audience",
	"groupIds",
	"volunteerSpots",
] as const;

interface EventCreateFormProps {
	defaultValues: EventFormInput;
	beforeFields?: ReactNode;
	afterType?: ReactNode;
	isReadingWorkoutDescription: boolean;
	onReadWorkoutDescription: ReadWorkoutDescription;
	onSubmit: (input: CreateEvent, values: EventFormInput) => Promise<void>;
	onCancel: () => void;
}

export function EventCreateForm({
	defaultValues,
	beforeFields,
	afterType,
	isReadingWorkoutDescription,
	onReadWorkoutDescription,
	onSubmit,
	onCancel,
}: EventCreateFormProps) {
	const [step, setStep] = useState<"event" | "workout">("event");
	const form = useForm<EventFormInput>({
		resolver: zodResolver(eventFormSchema, undefined, { raw: true }),
		defaultValues,
	});
	const isTraining = form.watch("type") === "training";

	return (
		<Form {...form}>
			<EventCreateHeader step={isTraining ? step : undefined} />
			<form
				onSubmit={form.handleSubmit(
					(values) => onSubmit(eventFormSchema.parse(values), values),
					(errors) =>
						setStep(
							EVENT_FIELDS.some((field) => errors[field]) ? "event" : "workout",
						),
				)}
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 pt-4 pb-5 md:px-6 md:pt-5 md:pb-6">
					{beforeFields}
					<div hidden={step !== "event"} className="space-y-6">
						<FormField
							control={form.control}
							name="type"
							render={({ field }) => (
								<FormItem>
									<FormLabel isRequired>Type</FormLabel>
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
											{EventTypes.map((eventType) => (
												<ToggleGroupItem key={eventType} value={eventType}>
													{EVENT_TYPE_LABELS[eventType]}
												</ToggleGroupItem>
											))}
										</ToggleGroup>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						{afterType}
						<EventDetailsFields />
					</div>
					<div hidden={step !== "workout"} className="space-y-6">
						<WorkoutFields
							isReadingWorkoutDescription={isReadingWorkoutDescription}
							onReadWorkoutDescription={onReadWorkoutDescription}
						/>
						<p className="text-[13px] leading-[18px] text-muted-foreground">
							Not planned yet? Skip for now and add the workout from the event
							later.
						</p>
					</div>
				</div>
				<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
					<Button
						type="button"
						variant="outline"
						className={cn(step === "event" && "flex-1 md:flex-none")}
						onClick={step === "workout" ? () => setStep("event") : onCancel}
					>
						{step === "workout" ? "Back" : "Cancel"}
					</Button>
					{step === "workout" && (
						<Button
							type="button"
							variant="ghost"
							className="flex-1 md:flex-none"
							disabled={
								form.formState.isSubmitting || isReadingWorkoutDescription
							}
							onClick={(event) => {
								form.setValue("hasWorkout", false);
								event.currentTarget.form?.requestSubmit();
							}}
						>
							Skip for now
						</Button>
					)}
					{isTraining && step === "event" && (
						<Button
							key="next"
							type="button"
							className="flex-[2] md:flex-none"
							onClick={async () => {
								if (await form.trigger([...EVENT_FIELDS])) {
									setStep("workout");
								}
							}}
						>
							Next
						</Button>
					)}
					{!(isTraining && step === "event") && (
						<Button
							key="save"
							type="submit"
							className={
								step === "workout"
									? "flex-1 md:flex-none"
									: "flex-[2] md:flex-none"
							}
							onClick={() => form.setValue("hasWorkout", true)}
							disabled={
								form.formState.isSubmitting || isReadingWorkoutDescription
							}
						>
							Save
						</Button>
					)}
				</DrawerFooter>
			</form>
		</Form>
	);
}
