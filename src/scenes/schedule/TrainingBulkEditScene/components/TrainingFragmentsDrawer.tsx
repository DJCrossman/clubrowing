"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { Form } from "@/components/ui/form";
import type { CreateWorkoutFragment, EventFormInput } from "@/schemas";
import { FragmentFields } from "../../ScheduleScene/components/FragmentFields/FragmentFields";
import type { ReadWorkoutDescription } from "../../ScheduleScene/components/WorkoutFields/WorkoutFields";
import type { BulkRow } from "../utils/trainingRows";

interface TrainingFragmentsDrawerProps {
	row: BulkRow;
	isReadingWorkoutDescription: boolean;
	onReadWorkoutDescription: ReadWorkoutDescription;
	onSave: (fragments: CreateWorkoutFragment[]) => void;
	onClose: () => void;
}

export const TrainingFragmentsDrawer = ({
	row,
	isReadingWorkoutDescription,
	onReadWorkoutDescription,
	onSave,
	onClose,
}: TrainingFragmentsDrawerProps) => {
	const [status, setStatus] = useState<
		"untouched" | "read" | "edited" | "failed"
	>("untouched");
	const form = useForm<EventFormInput>({
		defaultValues: {
			workout: { workoutType: row.workoutType, fragments: row.fragments ?? [] },
		},
	});
	const readDescription = async (description: string) => {
		try {
			const parsed = await onReadWorkoutDescription(description);
			form.setValue("workout.fragments", parsed.fragments ?? []);
			setStatus("read");
		} catch {
			setStatus("failed");
		}
	};
	const description = row.description?.trim() ?? "";

	return (
		<Drawer open onOpenChange={(open) => !open && onClose()} direction="right">
			<DrawerContent>
				<DrawerHeader className="flex flex-row items-center justify-between border-b pl-5 md:pl-6">
					<div>
						<DrawerTitle>Edit intervals</DrawerTitle>
						{row.title && <DrawerDescription>{row.title}</DrawerDescription>}
					</div>
					<DrawerCloseButton />
				</DrawerHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit((values) =>
							onSave(values.workout.fragments),
						)}
						className="flex min-h-0 flex-1 flex-col"
					>
						<div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-5 md:px-6 md:pt-5 md:pb-6">
							{description && (
								<div className="space-y-2.5">
									<p className="text-[15px] leading-[21px] whitespace-pre-line md:text-sm md:leading-5">
										{description}
									</p>
									{status === "untouched" && (
										<Button
											type="button"
											variant="outline"
											className="md:h-control-sm md:px-3"
											disabled={isReadingWorkoutDescription}
											onClick={() => readDescription(description)}
										>
											Read intervals from the description
										</Button>
									)}
								</div>
							)}
							<FragmentFields
								status={status}
								isReading={isReadingWorkoutDescription}
								onEdit={() => setStatus("edited")}
								onReread={() => readDescription(description)}
							/>
						</div>
						<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
							<Button
								type="button"
								variant="outline"
								className="flex-1 md:flex-none"
								onClick={onClose}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								className="flex-2 md:flex-none"
								disabled={isReadingWorkoutDescription}
							>
								Save
							</Button>
						</DrawerFooter>
					</form>
				</Form>
			</DrawerContent>
		</Drawer>
	);
};
