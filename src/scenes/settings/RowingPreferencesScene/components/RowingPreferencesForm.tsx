"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { IconLock } from "@tabler/icons-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { RowingPreferences } from "@/lib/trpc/types";
import {
	RowingRiggings,
	RowingSides,
	type SetRowingPreferences,
	setRowingPreferencesSchema,
} from "@/schemas";
import { RowingPeopleField, type RowingPerson } from "./RowingPeopleField";

const SIDE_LABELS = {
	port: "Port",
	starboard: "Starboard",
	either: "Either",
} satisfies Record<(typeof RowingSides)[number], string>;

const RIGGING_LABELS = {
	sculling: "Sculling",
	sweep: "Sweep",
	either: "Either",
} satisfies Record<(typeof RowingRiggings)[number], string>;

interface RowingPreferencesFormProps {
	preferences: RowingPreferences;
	/** Everyone the member can pick, without themselves. */
	people: RowingPerson[];
	isSaving: boolean;
	onSubmit: (values: SetRowingPreferences) => void;
}

export const RowingPreferencesForm = ({
	preferences,
	people,
	isSaving,
	onSubmit,
}: RowingPreferencesFormProps) => {
	const form = useForm({
		resolver: zodResolver(setRowingPreferencesSchema),
		defaultValues: {
			side: preferences.side,
			rigging: preferences.rigging,
			willingToCox: preferences.willingToCox,
			rowWith: preferences.rowWith.map(({ athleteId }) => athleteId),
			avoid: preferences.avoid.map(({ athleteId }) => athleteId),
		},
	});
	const rowWith = form.watch("rowWith") ?? [];
	const avoid = form.watch("avoid") ?? [];
	const knownPeople = [
		...people,
		...preferences.rowWith,
		...preferences.avoid,
	].filter(
		(person, index, all) =>
			all.findIndex(({ athleteId }) => athleteId === person.athleteId) ===
			index,
	);

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-col gap-6"
			>
				<p className="flex items-start gap-2 rounded-xl bg-input/50 px-3.5 py-3 text-[13px] leading-[18px] text-muted-foreground">
					<IconLock className="mt-px size-4 shrink-0" />
					Only you can see these. Coaches see the crews, never your answers.
				</p>
				<FormField
					control={form.control}
					name="side"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Side</FormLabel>
							<FormControl>
								<ToggleGroup
									variant="outline"
									value={field.value ? [field.value] : []}
									onValueChange={(values) => {
										const value = values[0];
										if (value) field.onChange(value);
									}}
									className="w-full md:max-w-sm"
								>
									{RowingSides.map((side) => (
										<ToggleGroupItem key={side} value={side}>
											{SIDE_LABELS[side]}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
							</FormControl>
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="rigging"
					render={({ field }) => (
						<FormItem>
							<FormLabel>Boats</FormLabel>
							<FormControl>
								<ToggleGroup
									variant="outline"
									value={field.value ? [field.value] : []}
									onValueChange={(values) => {
										const value = values[0];
										if (value) field.onChange(value);
									}}
									className="w-full md:max-w-sm"
								>
									{RowingRiggings.map((rigging) => (
										<ToggleGroupItem key={rigging} value={rigging}>
											{RIGGING_LABELS[rigging]}
										</ToggleGroupItem>
									))}
								</ToggleGroup>
							</FormControl>
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="willingToCox"
					render={({ field }) => (
						<FormItem className="flex flex-row items-center gap-3 rounded-xl border px-3.5 py-3">
							<div className="flex flex-1 flex-col gap-0.5">
								<FormLabel>Happy to cox</FormLabel>
								<FormDescription>
									You may be asked to cox an eight.
								</FormDescription>
							</div>
							<FormControl>
								<Switch
									checked={field.value ?? false}
									onCheckedChange={field.onChange}
								/>
							</FormControl>
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="rowWith"
					render={({ field }) => (
						<FormItem>
							<RowingPeopleField
								label="Row with"
								hint="Confidential: nobody sees this list, not even the people on it. Auto-fill tries to put you in the same boat. Up to 3 people."
								athleteIds={field.value ?? []}
								people={knownPeople}
								unavailableIds={avoid}
								onChange={field.onChange}
							/>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="avoid"
					render={({ field }) => (
						<FormItem>
							<RowingPeopleField
								label="Rather not row with"
								hint="Confidential: nobody sees this list, not even the people on it. Auto-fill keeps you apart when it can. Up to 3 people."
								athleteIds={field.value ?? []}
								people={knownPeople}
								unavailableIds={rowWith}
								onChange={field.onChange}
							/>
							<FormMessage />
						</FormItem>
					)}
				/>
				<Button type="submit" disabled={isSaving} className="md:self-start">
					Save preferences
				</Button>
			</form>
		</Form>
	);
};
