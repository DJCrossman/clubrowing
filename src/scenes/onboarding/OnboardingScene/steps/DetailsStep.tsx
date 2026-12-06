"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type SubmitHandler, useForm } from "react-hook-form";
import { toast } from "sonner";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import { DateInput } from "@/components/ui/date-input";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatGender } from "@/lib/formatters/formatGender";
import {
	type CompleteOnboarding,
	completeOnboardingSchema,
	GenderTypes,
} from "@/schemas";

export interface DetailsStepDefaults {
	firstName: string;
	lastName: string;
	nickname: string;
	phone: string;
	gender?: CompleteOnboarding["gender"];
	dateOfBirth: string;
}

interface DetailsStepProps {
	defaultValues: DetailsStepDefaults;
	isSubmitting: boolean;
	onSave: (data: CompleteOnboarding) => Promise<unknown>;
	onCompleted: () => Promise<void> | void;
	onBack?: () => void;
}

export function DetailsStep({
	defaultValues,
	isSubmitting,
	onSave,
	onCompleted,
	onBack,
}: DetailsStepProps) {
	const form = useForm<CompleteOnboarding>({
		resolver: zodResolver(completeOnboardingSchema),
		defaultValues: {
			firstName: defaultValues.firstName,
			lastName: defaultValues.lastName,
			nickname: defaultValues.nickname,
			phone: defaultValues.phone,
			dateOfBirth: defaultValues.dateOfBirth,
			gender: defaultValues.gender,
		},
	});

	const onSubmit: SubmitHandler<CompleteOnboarding> = async (data) => {
		try {
			await onSave(data);
			await onCompleted();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Failed to save your details",
			);
		}
	};

	return (
		<div className="space-y-6">
			<div className="space-y-2">
				<h1 className="text-2xl font-semibold tracking-[-0.4px]">
					Your details
				</h1>
				<p className="text-muted-foreground md:text-sm">
					Tell us a bit about yourself to finish creating your profile.
				</p>
			</div>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="grid grid-cols-2 gap-x-3 gap-y-4"
				>
					<FormField
						control={form.control}
						name="firstName"
						render={({ field }) => (
							<FormItem className="min-w-0">
								<FormLabel>First name</FormLabel>
								<FormControl>
									<Input autoFocus placeholder="First name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="lastName"
						render={({ field }) => (
							<FormItem className="min-w-0">
								<FormLabel>Last name</FormLabel>
								<FormControl>
									<Input placeholder="Last name" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="nickname"
						render={({ field }) => (
							<FormItem className="col-span-2">
								<FormLabel>Preferred name (optional)</FormLabel>
								<FormControl>
									<Input placeholder="What should we call you?" {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="phone"
						render={() => (
							<FormItem className="col-span-2">
								<FormLabel>Phone</FormLabel>
								<FormControl>
									<PhoneInput
										name="phone"
										placeholder="1 306 555 0123"
										control={form.control}
										defaultCountry="CA"
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="gender"
						render={({ field }) => (
							<FormItem className="col-span-2">
								<FormLabel>Gender</FormLabel>
								<FormControl>
									<ToggleGroup
										variant="outline"
										aria-label="Gender"
										value={field.value ? [field.value] : []}
										onValueChange={(values) => {
											const value = values[0];
											if (value) field.onChange(value);
										}}
										className="w-full"
									>
										{GenderTypes.map((gender) => (
											<ToggleGroupItem key={gender} value={gender}>
												{formatGender({ ...form.getValues(), gender })}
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
						name="dateOfBirth"
						render={({ field }) => (
							<FormItem className="col-span-2">
								<FormLabel>Date of birth</FormLabel>
								<FormControl>
									<DateInput {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<div className="col-span-2 mt-2 flex items-center justify-between gap-2">
						{onBack ? (
							<Button
								type="button"
								variant="ghost"
								onClick={onBack}
								disabled={isSubmitting}
							>
								Back
							</Button>
						) : (
							<span />
						)}
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? "Saving…" : "Continue"}
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
}
