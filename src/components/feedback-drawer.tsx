"use client";

import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { FeedbackForm } from "@/components/feedback-form";
import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
	closeFeedback,
	getFeedbackState,
	subscribeToFeedback,
} from "@/lib/feedback";
import { trpcClient } from "@/lib/trpc/client";

export const FeedbackDrawer = () => {
	const { open, request } = useSyncExternalStore(
		subscribeToFeedback,
		getFeedbackState,
		getFeedbackState,
	);
	// Read here, not in the form: a hook that mounts with the form still says
	// desktop on its first render, which is when autoFocus acts.
	const isMobile = useIsMobile();
	const submit = trpcClient.feedback.submit.useMutation();

	return (
		<Drawer
			open={open}
			onOpenChange={(next) => !next && closeFeedback()}
			direction="right"
		>
			<DrawerContent>
				<DrawerHeader className="flex flex-row items-center justify-between border-b pl-5 md:pl-6">
					<div>
						<DrawerTitle className="text-xl font-bold md:text-lg md:font-semibold">
							{request?.error ? "Report a problem" : "Send feedback"}
						</DrawerTitle>
						<DrawerDescription className="md:text-[13px]">
							Posted as a public GitHub issue, without your name.
						</DrawerDescription>
					</div>
					<DrawerCloseButton />
				</DrawerHeader>
				{request && (
					<FeedbackForm
						key={request.id}
						request={request}
						autoFocus={!isMobile}
						isSubmitting={submit.isPending}
						onSubmit={(values) =>
							submit.mutate(
								{
									...values,
									pagePath: request.pagePath,
									userAgent: navigator.userAgent,
									error: request.error,
								},
								{
									onSuccess: (issue) => {
										toast.success("Thanks for the feedback", {
											description: `Filed as issue #${issue.number}`,
											action: {
												label: "View",
												onClick: () =>
													window.open(
														issue.url,
														"_blank",
														"noopener,noreferrer",
													),
											},
										});
										closeFeedback();
									},
									onError: (error) => toast.error(error.message),
								},
							)
						}
					/>
				)}
			</DrawerContent>
		</Drawer>
	);
};
