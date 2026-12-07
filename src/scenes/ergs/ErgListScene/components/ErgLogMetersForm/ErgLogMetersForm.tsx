"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { DateTime } from "luxon";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import { DrawerFooter } from "@/components/ui/drawer";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { getClubToday } from "@/lib/schedule/week";
import type { Erg } from "@/lib/trpc/types";
import { type LogErgMeters, logErgMetersSchema } from "@/schemas";
import { ErgLogFormHeader } from "../ErgLogFormHeader/ErgLogFormHeader";

interface ErgLogMetersFormProps {
	ergId: string;
	ergName: string;
	lastReading: Erg["lastReading"];
	readingError?: string;
	onSubmit: (data: LogErgMeters) => Promise<void>;
	onCancel: () => void;
}

export function ErgLogMetersForm({
	ergId,
	ergName,
	lastReading,
	readingError,
	onSubmit,
	onCancel,
}: ErgLogMetersFormProps) {
	const form = useForm({
		resolver: zodResolver(logErgMetersSchema, undefined, { raw: true }),
		defaultValues: {
			ergId,
			date: getClubToday(),
			meters: "",
			note: "",
		},
	});

	return (
		<>
			<ErgLogFormHeader
				title="Log meters"
				ergName={ergName}
				onBack={onCancel}
			/>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(async (values) => {
						try {
							await onSubmit(logErgMetersSchema.parse(values));
						} catch {
							// The scene reports the error and the form stays open to retry.
						}
					})}
					className="flex min-h-0 flex-1 flex-col"
				>
					<div className="grid flex-1 content-start gap-5.5 overflow-y-auto px-5 pt-4 pb-5 md:gap-5 md:px-6 md:pt-5 md:pb-6">
						<FormField
							control={form.control}
							name="date"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Date</FormLabel>
									<FormControl>
										<DateInput {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="meters"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Lifetime meters</FormLabel>
									<FormControl>
										<Input
											type="number"
											inputMode="numeric"
											min={0}
											className="tabular-nums"
											{...field}
											value={String(field.value ?? "")}
										/>
									</FormControl>
									<FormDescription>
										As shown on the monitor. It corrects the ERG's total
										distance.
										{lastReading &&
											` Last reading ${lastReading.meters.toLocaleString("en-US")} m on ${DateTime.fromISO(lastReading.date).toFormat("MMM d, yyyy")}.`}
									</FormDescription>
									<FormMessage>
										{form.formState.isSubmitted && readingError}
									</FormMessage>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="note"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Note (optional)</FormLabel>
									<FormControl>
										<Input placeholder="Anything worth knowing" {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>
					<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
						<Button
							variant="outline"
							className="max-md:flex-1"
							type="button"
							onClick={onCancel}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							className="max-md:flex-2"
							disabled={form.formState.isSubmitting}
						>
							Save reading
						</Button>
					</DrawerFooter>
				</form>
			</Form>
		</>
	);
}
