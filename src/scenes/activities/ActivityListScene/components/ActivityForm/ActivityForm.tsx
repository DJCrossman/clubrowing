"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MaximizeIcon } from "lucide-react";
import { DateTime } from "luxon";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import {
	type SubmitHandler,
	type UseFormReturn,
	useForm,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combo-box";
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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDuration, formatMeters } from "@/lib/formatters";
import type { Boats, Ergs, Workouts } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import {
	COURSE_LAP_METERS,
	type CreateActivity,
	type CreateActivityFormInput,
	createActivityFormSchema,
} from "@/schemas";
import { findScheduledWorkoutId } from "../../utils/findScheduledWorkoutId";
import { FullscreenImageOverlay } from "../FullscreenImageOverlay/FullscreenImageOverlay";

const toCreateActivity = (input: CreateActivityFormInput): CreateActivity =>
	createActivityFormSchema.parse(input);

export type UploadErgActivityScreenshot = (
	params: {
		file: File;
	} & Pick<Extract<CreateActivity, { type: "erg" }>, "athleteId" | "ergId">,
) => Promise<{ success: boolean; data?: CreateActivity }>;

interface ActivityFormProps {
	boats: Boats;
	ergs: Ergs;
	workouts: Workouts;
	defaultValues?: Partial<CreateActivityFormInput>;
	isUploadingErgActivityScreenshot?: boolean;
	canHide?: boolean;
	canChangeType?: boolean;
	canAddScreenshot?: boolean;
	shouldProposeWorkout?: boolean;
	shouldFillFromWorkout?: boolean;
	shouldPinActions?: boolean;
	isImageFullscreen: boolean;
	onSubmit: (submission: {
		data: CreateActivity;
		screenshot: File | null;
	}) => void | Promise<void>;
	onUploadErgActivityScreenshot?: UploadErgActivityScreenshot;
	onCancel?: (() => void) | string;
	setIsImageFullscreen: (isFullscreen: boolean) => void;
}

export function ActivityForm({
	boats,
	workouts,
	defaultValues,
	isUploadingErgActivityScreenshot: isUploading = false,
	canHide = false,
	canChangeType = true,
	canAddScreenshot = false,
	shouldProposeWorkout = false,
	shouldFillFromWorkout = true,
	shouldPinActions = false,
	isImageFullscreen,
	onSubmit,
	onUploadErgActivityScreenshot,
	onCancel: cancelLinkOrAction,
	setIsImageFullscreen,
}: ActivityFormProps) {
	const [uploadedFile, setUploadedFile] = useState<File | null>(null);
	const [uploadError, setUploadError] = useState<string | null>(null);
	const screenshotInputRef = useRef<HTMLInputElement>(null);

	const currentMonth = DateTime.now().month;
	const defaultType = currentMonth >= 5 && currentMonth <= 9 ? "water" : "erg";
	const startDate = DateTime.now().toISO();
	const form = useForm<CreateActivityFormInput>({
		resolver: zodResolver(createActivityFormSchema, undefined, { raw: true }),
		defaultValues: {
			type: defaultType,
			name: "",
			startDate,
			timezone: DateTime.now().zoneName,
			workoutType: "distance",
			elapsedTime: 0,
			athleteId: undefined,
			boatId: undefined,
			ergId: undefined,
			workoutId: shouldProposeWorkout
				? findScheduledWorkoutId({ workouts, type: defaultType, startDate })
				: undefined,
			courseType: "course",
			...defaultValues,
		},
	});

	const type = form.watch("type");
	const laps = form.watch("laps");
	const courseType = form.watch("courseType");
	const workoutId = form.watch("workoutId");

	const visibleWorkouts = useMemo(() => {
		const startOfToday = DateTime.now().startOf("day");
		return workouts.filter(
			(w) =>
				w.activityType === type &&
				(w.id === workoutId || DateTime.fromISO(w.startDate) >= startOfToday),
		);
	}, [workouts, type, workoutId]);

	const handleUpload = useCallback(
		async (file: File) => {
			if (!onUploadErgActivityScreenshot) return;
			setUploadError(null);
			try {
				const currentAthleteId = form.getValues("athleteId");

				if (!currentAthleteId) {
					setUploadError("Please select an athlete first");
					return;
				}

				const result = await onUploadErgActivityScreenshot({
					file,
					athleteId: currentAthleteId,
				});

				if (result.success && result.data) {
					form.reset(
						{
							...result.data,
							workoutId:
								shouldProposeWorkout && !form.getFieldState("workoutId").isDirty
									? (findScheduledWorkoutId({
											workouts,
											type: result.data.type,
											startDate: result.data.startDate,
										}) ?? "")
									: form.getValues("workoutId"),
						},
						{ keepDirty: true },
					);
				} else {
					setUploadError("Failed to parse screenshot");
				}
			} catch (error) {
				console.error("Upload error:", error);
				setUploadError(
					error instanceof Error ? error.message : "Failed to parse screenshot",
				);
			}
		},
		[onUploadErgActivityScreenshot, form, shouldProposeWorkout, workouts],
	);

	const handleTypeChange = (newType: string) => {
		if (newType !== "erg" && newType !== "water") return;
		form.setValue("type", newType);
		if (shouldProposeWorkout && !form.getFieldState("workoutId").isDirty) {
			form.setValue(
				"workoutId",
				findScheduledWorkoutId({
					workouts,
					type: newType,
					startDate: form.getValues("startDate"),
				}) ?? "",
			);
		}
		form.clearErrors();
		if (newType !== "erg") {
			setUploadedFile(null);
			setUploadError(null);
		}
	};

	const handleSubmit: SubmitHandler<CreateActivityFormInput> = (values) => {
		if (values.type === "water" && !values.workoutId) {
			form.setError("workoutId", { message: "Please select a workout" });
			return;
		}
		return onSubmit({
			data: toCreateActivity(values),
			screenshot: uploadedFile,
		});
	};

	const previewDistance =
		type === "water" && laps && courseType
			? laps * COURSE_LAP_METERS[courseType]
			: 0;

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(handleSubmit)}
				className={cn(
					"flex flex-col gap-5",
					shouldPinActions && "min-h-0 flex-1 gap-0",
				)}
			>
				<div
					className={cn(
						"space-y-5",
						shouldPinActions &&
							"min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5 md:px-6 md:pb-6",
					)}
				>
					<Tabs value={type} onValueChange={handleTypeChange}>
						<TabsList className="grid w-full grid-cols-2">
							<TabsTrigger value="water" disabled={!canChangeType}>
								Boat
							</TabsTrigger>
							<TabsTrigger value="erg">ERG</TabsTrigger>
						</TabsList>

						<TabsContent value="water" className="space-y-5 pt-3">
							<WorkoutCombobox
								form={form}
								workouts={visibleWorkouts}
								shouldFillFromWorkout={shouldFillFromWorkout}
							/>

							<FormField
								control={form.control}
								name="boatId"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Boat</FormLabel>
										<FormControl>
											<Combobox
												value={field.value ?? ""}
												values={boats.map((boat) => ({
													value: boat.id,
													label: boat.name,
												}))}
												searchPlaceholder="Search boats..."
												selectPlaceholder="Select boat..."
												emptyText="No boats found."
												onValueChange={(value) => {
													field.onChange(value);
												}}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<div className="flex flex-col gap-5 md:grid md:grid-cols-[120px_minmax(0,1fr)] md:gap-3">
								<FormField
									control={form.control}
									name="laps"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Laps</FormLabel>
											<FormControl>
												<Input
													type="number"
													min={0.5}
													step={0.5}
													value={field.value ?? ""}
													onChange={(e) => {
														const v = e.target.value;
														field.onChange(v === "" ? undefined : Number(v));
													}}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="courseType"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Course</FormLabel>
											<FormControl>
												<Tabs
													value={field.value ?? "course"}
													onValueChange={(v) => {
														if (v === "course" || v === "into_the_bay")
															field.onChange(v);
													}}
												>
													<TabsList className="grid w-full grid-cols-2">
														<TabsTrigger value="course">Course</TabsTrigger>
														<TabsTrigger value="into_the_bay">
															Into the bay
														</TabsTrigger>
													</TabsList>
												</Tabs>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>

							<div className="space-y-1">
								<FormLabel>Distance</FormLabel>
								<div className="flex h-control items-center rounded-lg border bg-muted/50 px-3 text-[15px] md:text-sm">
									{previewDistance > 0 ? formatMeters(previewDistance) : "—"}
								</div>
							</div>
						</TabsContent>

						<TabsContent value="erg" className="space-y-5 pt-3">
							<WorkoutCombobox
								form={form}
								workouts={visibleWorkouts}
								shouldFillFromWorkout={shouldFillFromWorkout}
							/>

							{!!onUploadErgActivityScreenshot && (
								<>
									<fieldset className="space-y-2" disabled={isUploading}>
										<FormLabel>Upload ERG Screenshot</FormLabel>
										{!uploadedFile && (
											<div className="flex items-center gap-2">
												<Input
													type="file"
													accept="image/*"
													onChange={async (
														event: React.ChangeEvent<HTMLInputElement>,
													) => {
														if (!onUploadErgActivityScreenshot) return;
														const file = event.target.files?.[0];
														if (!file) return;

														if (!file.type.startsWith("image/")) {
															setUploadError("Please upload an image file");
															return;
														}

														setUploadedFile(file);
														await handleUpload(file);
														event.target.value = "";
													}}
													disabled={isUploading}
													className="flex-1 pl-1.5 text-muted-foreground file:mr-2.5 file:h-8 file:rounded-sm file:bg-muted file:px-2.5 file:font-semibold file:text-foreground md:pl-1 md:file:h-7.5"
												/>
												{isUploading && (
													<span className="text-sm text-muted-foreground">
														Parsing...
													</span>
												)}
											</div>
										)}
										{uploadError && (
											<p className="text-sm text-destructive">{uploadError}</p>
										)}
										<p className="text-sm text-muted-foreground">
											Upload an ERG screenshot to auto-fill activity details.
											It's kept with the activity.{" "}
											{uploadedFile && !isUploading && (
												<span className="flex gap-4 md:inline-flex md:gap-0">
													<Button
														variant="link"
														size="sm"
														className="max-md:h-control max-md:px-0"
														onClick={() => handleUpload(uploadedFile)}
													>
														Parse Again
													</Button>
													<Button
														variant="link"
														size="sm"
														className="max-md:h-control max-md:px-0"
														onClick={() => {
															setUploadedFile(null);
															setUploadError(null);
														}}
													>
														Remove Image
													</Button>
												</span>
											)}
										</p>
									</fieldset>
									{!!uploadedFile && (
										<fieldset disabled={isUploading} className="space-y-4">
											<div className="space-y-2">
												<FormLabel>
													Uploaded Image
													{isUploading && (
														<span className="text-sm text-muted-foreground">
															Parsing...
														</span>
													)}
												</FormLabel>
												<div className="relative aspect-video w-full max-w-md overflow-hidden rounded-lg border">
													<Image
														src={URL.createObjectURL(uploadedFile)}
														alt="ERG activity screenshot"
														fill
														unoptimized
														className="object-contain"
													/>
													<Button
														type="button"
														variant="secondary"
														size="icon"
														aria-label="View full screen"
														className="absolute top-2 right-2 md:size-control-sm"
														onClick={() => setIsImageFullscreen(true)}
													>
														<MaximizeIcon className="h-4 w-4" />
													</Button>
												</div>
											</div>

											<div className="space-y-2">
												<FormLabel>Parsed Data</FormLabel>
												<div
													className={cn(
														"rounded-lg border p-4 space-y-2 bg-muted/50",
														isUploading && "opacity-55",
													)}
												>
													<div className="grid grid-cols-2 gap-2 text-sm">
														<div className="font-medium">Description:</div>
														<div>{form.watch("name") || "—"}</div>

														<div className="font-medium">Distance:</div>
														<div>
															{form.watch("distance")
																? `${form.watch("distance")}m`
																: "—"}
														</div>

														<div className="font-medium">Elapsed Time:</div>
														<div>
															{form.watch("elapsedTime")
																? formatDuration(form.watch("elapsedTime"))
																: "—"}
														</div>
														<div className="font-medium">Start Date:</div>
														<div>
															{form.watch("startDate")
																? DateTime.fromISO(
																		form.watch("startDate"),
																	).toLocaleString(DateTime.DATE_MED)
																: "—"}
														</div>
													</div>
												</div>
											</div>
										</fieldset>
									)}
								</>
							)}
						</TabsContent>
					</Tabs>

					{canHide && (
						<FormField
							control={form.control}
							name="isHidden"
							render={({ field }) => (
								<FormItem className="flex items-start justify-between gap-4">
									<div className="space-y-1">
										<FormLabel>Hide from others</FormLabel>
										<FormDescription>
											Coaches and teammates won't see it, and it won't count as
											a 2K or 6K. Its meters still count.
										</FormDescription>
									</div>
									<FormControl>
										<Switch
											aria-label="Hide from others"
											checked={field.value ?? false}
											onCheckedChange={field.onChange}
										/>
									</FormControl>
								</FormItem>
							)}
						/>
					)}

					{canAddScreenshot && (
						<div className="space-y-2">
							<Label>Screenshot</Label>
							{!uploadedFile && (
								<>
									<input
										ref={screenshotInputRef}
										type="file"
										accept="image/*"
										className="hidden"
										onChange={(event) => {
											const file = event.target.files?.[0];
											event.target.value = "";
											if (file) setUploadedFile(file);
										}}
									/>
									<Button
										type="button"
										variant="outline"
										className="w-full"
										onClick={() => screenshotInputRef.current?.click()}
									>
										Add screenshot
									</Button>
								</>
							)}
							{!!uploadedFile && (
								<>
									<button
										type="button"
										className="relative block aspect-video w-full max-w-md overflow-hidden rounded-lg border"
										onClick={() => setIsImageFullscreen(true)}
									>
										<Image
											src={URL.createObjectURL(uploadedFile)}
											alt="Activity screenshot"
											fill
											unoptimized
											className="object-contain"
										/>
									</button>
									<p className="text-sm text-muted-foreground">
										A screenshot can't be changed once it's saved.{" "}
										<Button
											type="button"
											variant="link"
											size="sm"
											onClick={() => setUploadedFile(null)}
										>
											Remove Image
										</Button>
									</p>
								</>
							)}
						</div>
					)}
				</div>

				<fieldset
					className={cn(
						"flex justify-between gap-4",
						shouldPinActions &&
							"gap-2.5 border-t px-5 py-3 md:justify-end md:px-6 md:py-4",
					)}
					disabled={isUploading || form.formState.isSubmitting}
				>
					<CancelButton
						className={shouldPinActions ? "max-md:flex-1" : undefined}
						onCancel={cancelLinkOrAction}
					/>
					<Button
						type="submit"
						className={shouldPinActions ? "max-md:flex-2" : undefined}
					>
						{form.formState.isSubmitting ? "Saving..." : "Save"}
					</Button>
				</fieldset>
			</form>

			{isImageFullscreen && uploadedFile && (
				<FullscreenImageOverlay
					src={URL.createObjectURL(uploadedFile)}
					onClose={() => setIsImageFullscreen(false)}
				/>
			)}
		</Form>
	);
}

interface WorkoutComboboxProps {
	form: UseFormReturn<CreateActivityFormInput>;
	workouts: Workouts;
	shouldFillFromWorkout: boolean;
}

function WorkoutCombobox({
	form,
	workouts,
	shouldFillFromWorkout,
}: WorkoutComboboxProps) {
	return (
		<FormField
			control={form.control}
			name="workoutId"
			render={({ field }) => (
				<FormItem>
					<FormLabel>Workout</FormLabel>
					<FormControl>
						<Combobox
							value={field.value ?? ""}
							values={workouts.map((workout) => ({
								value: workout.id,
								label: `${workout.eventTitle ?? workout.description} — ${DateTime.fromISO(
									workout.startDate,
								).toLocaleString(DateTime.DATE_MED)}`,
							}))}
							searchPlaceholder="Search workouts..."
							selectPlaceholder="Select workout..."
							emptyText="No workouts found."
							onValueChange={(value) => {
								field.onChange(value);
								const workout = workouts.find((w) => w.id === value);
								if (!workout || !shouldFillFromWorkout) return;
								form.setValue(
									"name",
									workout.eventTitle ?? workout.description,
								);
								form.setValue("startDate", workout.startDate);
								form.setValue("workoutType", workout.workoutType);
								form.setValue("elapsedTime", workout.elapsedTime ?? 0);
								if (form.getValues("type") === "erg") {
									form.setValue("distance", workout.distance ?? 0);
								}
							}}
						/>
					</FormControl>
					<FormMessage />
				</FormItem>
			)}
		/>
	);
}

const CancelButton = ({
	className,
	onCancel: cancelLinkOrAction,
}: { className?: string } & Pick<ActivityFormProps, "onCancel">) => {
	if (!cancelLinkOrAction) return null;

	if (typeof cancelLinkOrAction === "string") {
		return (
			<Button
				variant="outline"
				className={className}
				render={<Link href={cancelLinkOrAction} />}
			>
				Cancel
			</Button>
		);
	}

	return (
		<Button
			variant="outline"
			type="button"
			className={className}
			onClick={() => {
				cancelLinkOrAction();
			}}
		>
			Cancel
		</Button>
	);
};
