"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { getClubToday } from "@/lib/schedule/week";
import {
	ErgServiceTypes,
	type LogErgService,
	logErgServiceSchema,
} from "@/schemas";
import { ergServiceTypeLabels } from "../../utils/ergServiceTypeLabels";
import { ErgLogFormHeader } from "../ErgLogFormHeader/ErgLogFormHeader";

interface ErgLogServiceFormProps {
	ergId: string;
	ergName: string;
	onSubmit: (data: LogErgService) => Promise<void>;
	onCancel: () => void;
}

export function ErgLogServiceForm({
	ergId,
	ergName,
	onSubmit,
	onCancel,
}: ErgLogServiceFormProps) {
	const form = useForm({
		resolver: zodResolver(logErgServiceSchema, undefined, { raw: true }),
		defaultValues: {
			ergId,
			date: getClubToday(),
			meters: "",
			note: "",
			cost: "",
		},
	});

	return (
		<>
			<ErgLogFormHeader
				title="Log service"
				ergName={ergName}
				onBack={onCancel}
			/>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(async (values) => {
						try {
							await onSubmit(logErgServiceSchema.parse(values));
						} catch {
							// The scene toasts the error and the form stays open to retry.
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
							name="serviceType"
							render={({ field }) => (
								<FormItem>
									<FormLabel>What was done</FormLabel>
									<FormControl>
										<ToggleGroup
											aria-label="What was done"
											value={field.value ? [field.value] : []}
											onValueChange={(values) => {
												const value = values[0];
												if (value) field.onChange(value);
											}}
											className="w-full flex-wrap gap-2"
										>
											{ErgServiceTypes.map((serviceType) => (
												<ToggleGroupItem
													key={serviceType}
													value={serviceType}
													className="flex-none gap-1.5 rounded-full border border-input px-3.5 text-subtle-foreground first:rounded-full last:rounded-full data-pressed:border-foreground data-pressed:bg-foreground data-pressed:text-background"
												>
													{field.value === serviceType && (
														<Check className="size-3.5" />
													)}
													{ergServiceTypeLabels[serviceType]}
												</ToggleGroupItem>
											))}
										</ToggleGroup>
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
									<FormLabel>Lifetime meters (optional)</FormLabel>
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
										Leave blank if you didn't check the monitor.
									</FormDescription>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="note"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Notes</FormLabel>
									<FormControl>
										<Textarea
											placeholder="Parts, cleaning, anything the next person should know"
											className="min-h-24"
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="cost"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Cost (optional)</FormLabel>
									<div className="relative">
										<span
											aria-hidden
											className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground"
										>
											$
										</span>
										<FormControl>
											<Input
												inputMode="decimal"
												placeholder="0.00"
												className="pl-6.5 tabular-nums"
												{...field}
												value={String(field.value ?? "")}
											/>
										</FormControl>
									</div>
									<FormDescription>
										Parts or labour paid by the club.
									</FormDescription>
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
							Save service
						</Button>
					</DrawerFooter>
				</form>
			</Form>
		</>
	);
}
