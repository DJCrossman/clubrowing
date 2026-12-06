"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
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
import { closeFeedback, type FeedbackRequest } from "@/lib/feedback";
import {
	type FeedbackForm as FeedbackFormValues,
	type FeedbackType,
	FeedbackTypes,
	feedbackFormSchema,
} from "@/schemas";

const TYPE_LABELS: Record<FeedbackType, string> = {
	bug: "Bug",
	idea: "Idea",
	question: "Question",
};

export const FeedbackForm = ({
	request,
	autoFocus,
	isSubmitting,
	onSubmit,
}: {
	request: FeedbackRequest;
	autoFocus: boolean;
	isSubmitting: boolean;
	onSubmit: (values: FeedbackFormValues) => void;
}) => {
	const form = useForm<FeedbackFormValues>({
		resolver: zodResolver(feedbackFormSchema),
		defaultValues: {
			type: request.error ? "bug" : "idea",
			title: request.error ? `Error on ${request.pagePath}` : "",
			description: "",
		},
	});

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex min-h-0 flex-1 flex-col max-md:overflow-y-auto"
			>
				<div className="space-y-6 p-5 md:min-h-0 md:flex-1 md:overflow-y-auto md:p-6">
					<FormField
						control={form.control}
						name="type"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Type</FormLabel>
								<FormControl>
									<ToggleGroup
										variant="outline"
										value={[field.value]}
										onValueChange={(values) => {
											const value = values[0];
											if (value) field.onChange(value);
										}}
										className="w-full"
									>
										{FeedbackTypes.map((type) => (
											<ToggleGroupItem key={type} value={type}>
												{TYPE_LABELS[type]}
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
						name="title"
						render={({ field }) => (
							<FormItem>
								<FormLabel isRequired>Summary</FormLabel>
								<FormControl>
									<Input
										placeholder="One line about what's up"
										autoFocus={autoFocus && !request.error}
										{...field}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="description"
						render={({ field }) => (
							<FormItem>
								<FormLabel>Details</FormLabel>
								<FormControl>
									<Textarea
										className="min-h-32"
										placeholder={
											request.error
												? "What were you doing when this happened?"
												: "Anything that helps us understand it"
										}
										autoFocus={autoFocus && !!request.error}
										{...field}
									/>
								</FormControl>
								<FormDescription>
									We attach the page you're on and your browser. Don't include
									personal details.
								</FormDescription>
								<FormMessage />
							</FormItem>
						)}
					/>
					{request.error && (
						<div className="rounded-lg border bg-background p-3 text-sm">
							<p className="font-medium">Error details attached</p>
							<p className="mt-1 font-mono text-xs break-words text-muted-foreground">
								{request.error.message}
							</p>
						</div>
					)}
				</div>
				<DrawerFooter className="flex-row justify-end px-5 pt-0 pb-7 md:border-t md:px-6 md:pt-4 md:pb-4">
					<Button type="button" variant="outline" onClick={closeFeedback}>
						Cancel
					</Button>
					<Button type="submit" disabled={isSubmitting}>
						{isSubmitting ? "Sending…" : "Send"}
					</Button>
				</DrawerFooter>
			</form>
		</Form>
	);
};
