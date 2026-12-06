"use client";

import { IconSparkles } from "@tabler/icons-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import type { CreateEvent, EventFormInput } from "@/schemas";
import { getNewEventFormValues } from "../../utils/getEventFormValues";
import { EventCreateForm } from "../EventCreateForm/EventCreateForm";
import {
	EventPromptForm,
	type ReadEventsPrompt,
} from "../EventPromptForm/EventPromptForm";
import type { ReadWorkoutDescription } from "../WorkoutFields/WorkoutFields";

interface EventCreateDrawerProps {
	isOpen: boolean;
	defaultDate: string;
	defaultValues?: EventFormInput;
	isReadingEventsPrompt?: boolean;
	isReadingWorkoutDescription: boolean;
	onReadEventsPrompt?: ReadEventsPrompt;
	onReadWorkoutDescription: ReadWorkoutDescription;
	onClose: () => void;
	onSubmit: (input: CreateEvent) => Promise<void>;
	onSubmitMany?: (inputs: CreateEvent[]) => Promise<void>;
}

export const EventCreateDrawer = ({
	isOpen,
	defaultDate,
	defaultValues,
	isReadingEventsPrompt,
	isReadingWorkoutDescription,
	onReadEventsPrompt,
	onReadWorkoutDescription,
	onClose,
	onSubmit,
	onSubmitMany,
}: EventCreateDrawerProps) => (
	<Drawer
		open={isOpen}
		onOpenChange={(open) => !open && onClose()}
		direction="right"
	>
		<DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-140">
			<EventCreateBody
				defaultDate={defaultDate}
				defaultValues={defaultValues}
				isReadingEventsPrompt={isReadingEventsPrompt}
				isReadingWorkoutDescription={isReadingWorkoutDescription}
				onReadEventsPrompt={onReadEventsPrompt}
				onReadWorkoutDescription={onReadWorkoutDescription}
				onClose={onClose}
				onSubmit={onSubmit}
				onSubmitMany={onSubmitMany}
			/>
		</DrawerContent>
	</Drawer>
);

// DrawerContent unmounts once its closing animation ends, so each opening
// starts on the single-event form.
const EventCreateBody = ({
	defaultDate,
	defaultValues,
	isReadingEventsPrompt = false,
	isReadingWorkoutDescription,
	onReadEventsPrompt,
	onReadWorkoutDescription,
	onClose,
	onSubmit,
	onSubmitMany,
}: Omit<EventCreateDrawerProps, "isOpen">) => {
	const [mode, setMode] = useState<"form" | "prompt">("form");

	if (mode === "prompt" && onSubmitMany && onReadEventsPrompt) {
		return (
			<EventPromptForm
				startDate={defaultDate}
				afterType={
					<Button
						type="button"
						variant="link"
						className="h-auto min-h-11 p-0 text-[15px] font-semibold underline has-[>svg]:px-0 md:min-h-0 md:text-sm"
						onClick={() => setMode("form")}
					>
						Add a single event instead
					</Button>
				}
				isReadingEventsPrompt={isReadingEventsPrompt}
				isReadingWorkoutDescription={isReadingWorkoutDescription}
				onReadEventsPrompt={onReadEventsPrompt}
				onReadWorkoutDescription={onReadWorkoutDescription}
				onSubmit={onSubmitMany}
				onCancel={onClose}
			/>
		);
	}

	return (
		<EventCreateForm
			defaultValues={defaultValues ?? getNewEventFormValues(defaultDate)}
			afterType={
				onSubmitMany &&
				onReadEventsPrompt && (
					<Button
						type="button"
						variant="link"
						className="h-auto min-h-11 p-0 text-[15px] font-semibold underline has-[>svg]:px-0 md:min-h-0 md:text-sm"
						onClick={() => setMode("prompt")}
					>
						<IconSparkles />
						Create several events from a prompt
					</Button>
				)
			}
			isReadingWorkoutDescription={isReadingWorkoutDescription}
			onReadWorkoutDescription={onReadWorkoutDescription}
			onSubmit={onSubmit}
			onCancel={onClose}
		/>
	);
};
