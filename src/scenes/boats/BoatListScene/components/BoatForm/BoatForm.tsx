"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { type SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combo-box";
import { DrawerFooter } from "@/components/ui/drawer";
import { DualRangeSlider } from "@/components/ui/dual-range-slider";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
	formatManufacturer,
	formatSeatSetup,
	formatWeight,
} from "@/lib/formatters";
import {
	type CreateBoat,
	createBoatSchema,
	ManufacturerTypes,
	RiggingTypes,
	SeatTypes,
	WeightUnitTypes,
} from "@/schemas/boat.schema";

interface BoatFormProps {
	initialValues?: Partial<CreateBoat>;
	onSubmit: SubmitHandler<CreateBoat>;
	onCancel?: (() => void) | string;
}

export function BoatForm({
	initialValues,
	onSubmit,
	onCancel: cancelLinkOrAction,
}: BoatFormProps) {
	const form = useForm<CreateBoat>({
		resolver: zodResolver(createBoatSchema),
		defaultValues: {
			name: initialValues?.name ?? "",
			manufacturer: initialValues?.manufacturer ?? undefined,
			seats: initialValues?.seats ?? "1",
			rigging: initialValues?.rigging ?? "sculling",
			weightRange: initialValues?.weightRange ?? {
				min: 120,
				max: 180,
				unit: "pound",
			},
		},
	});

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex min-h-0 flex-1 flex-col"
			>
				<div className="flex flex-1 flex-col gap-5.5 overflow-y-auto px-5 pt-4 pb-5 md:gap-5 md:px-6 md:pt-5 md:pb-6">
					<FormField
						control={form.control}
						name="name"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Name</FormLabel>
								<FormControl>
									<Input placeholder="Boat Name" autoFocus {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="manufacturer"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Manufacturer</FormLabel>
								<FormControl>
									<Combobox
										value={field.value}
										values={ManufacturerTypes.map((manufacturer) => ({
											value: manufacturer,
											label: formatManufacturer(manufacturer),
										}))}
										searchPlaceholder="Search manufacturers..."
										selectPlaceholder="Select manufacturer..."
										emptyText="No manufacturers found."
										onValueChange={(value) => {
											field.onChange(value);
											field.onBlur();
										}}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="grid grid-cols-2 gap-3">
						<FormField
							control={form.control}
							name="seats"
							render={({ field }) => (
								<FormItem className="min-w-0">
									<FormLabel>Seats</FormLabel>
									<FormControl>
										<Select
											items={SeatTypes.map((seat) => ({
												value: seat,
												label: formatSeatSetup({
													seats: seat,
													rigging: form.watch("rigging"),
												}),
											}))}
											onValueChange={field.onChange}
											defaultValue={field.value}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select Seats" />
											</SelectTrigger>
											<SelectContent>
												{SeatTypes.map((seat) => (
													<SelectItem key={seat} value={seat}>
														{formatSeatSetup({
															seats: seat,
															rigging: form.watch("rigging"),
														})}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="rigging"
							render={({ field }) => (
								<FormItem className="min-w-0">
									<FormLabel>Rigging</FormLabel>
									<FormControl>
										<Select
											items={RiggingTypes.map((rigging) => ({
												value: rigging,
												label:
													rigging.charAt(0).toUpperCase() + rigging.slice(1),
											}))}
											onValueChange={field.onChange}
											defaultValue={field.value}
										>
											<SelectTrigger>
												<SelectValue placeholder="Select Rigging" />
											</SelectTrigger>
											<SelectContent>
												{RiggingTypes.map((rigging) => (
													<SelectItem key={rigging} value={rigging}>
														{rigging.charAt(0).toUpperCase() + rigging.slice(1)}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</div>

					<FormField
						control={form.control}
						name="weightRange"
						render={() => (
							<FormItem>
								<FormLabel>Weight Range</FormLabel>
								<FormControl>
									<DualRangeSlider
										label={(value) =>
											value &&
											formatWeight({
												value,
												unit: form.watch("weightRange.unit"),
											})
										}
										labelPosition="bottom"
										onValueChange={(value) => {
											form.setValue("weightRange", {
												min: value[0],
												max: value[1],
												unit: form.watch("weightRange.unit"),
											});
										}}
										value={[
											form.watch("weightRange.min"),
											form.watch("weightRange.max"),
										]}
										min={
											form.watch("weightRange.unit") === "kilogram" ? 40 : 100
										}
										max={
											form.watch("weightRange.unit") === "kilogram" ? 120 : 250
										}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="weightRange.unit"
						render={({ field }) => (
							<FormItem className="mt-3">
								<FormLabel>Weight Unit</FormLabel>
								<FormControl>
									<ToggleGroup
										variant="outline"
										aria-label="Weight unit"
										value={[field.value]}
										onValueChange={(values) => {
											const unit = WeightUnitTypes.find(
												(type) => type === values[0],
											);
											if (!unit || unit === field.value) return;
											const factor = unit === "kilogram" ? 0.453592 : 2.20462;
											form.setValue(
												"weightRange.min",
												Math.round(form.watch("weightRange.min") * factor),
											);
											form.setValue(
												"weightRange.max",
												Math.round(form.watch("weightRange.max") * factor),
											);
											field.onChange(unit);
										}}
										className="w-full md:w-60"
									>
										{WeightUnitTypes.map((unit) => (
											<ToggleGroupItem key={unit} value={unit}>
												{unit.charAt(0).toUpperCase() + unit.slice(1)}
											</ToggleGroupItem>
										))}
									</ToggleGroup>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
				<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
					{typeof cancelLinkOrAction === "string" && (
						<Button
							variant="outline"
							className="max-md:flex-1"
							render={<Link href={cancelLinkOrAction} />}
						>
							Cancel
						</Button>
					)}
					{typeof cancelLinkOrAction === "function" && (
						<Button
							variant="outline"
							type="button"
							className="max-md:flex-1"
							onClick={() => {
								cancelLinkOrAction();
							}}
						>
							Cancel
						</Button>
					)}
					<Button type="submit" className="max-md:flex-2">
						Save
					</Button>
				</DrawerFooter>
			</form>
		</Form>
	);
}
