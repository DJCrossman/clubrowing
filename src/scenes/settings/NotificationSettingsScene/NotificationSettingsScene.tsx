"use client";

import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useAuth";
import {
	type NotificationPermissionState,
	useNotifications,
} from "@/hooks/useNotifications";
import {
	NOTIFICATION_SCOPE_ACTIVITIES,
	NOTIFICATION_SCOPE_ALL,
	NOTIFICATION_SCOPE_SCHEDULE,
} from "@/lib/notifications";
import { trpcClient } from "@/lib/trpc/client";
import { PreferenceRow } from "./components";

export const NotificationSettingsScene = () => {
	const { hasAthlete } = useCurrentUser();
	const notifications = useNotifications({ enabled: hasAthlete });
	const sendTest = trpcClient.notifications.sendTest.useMutation({
		onSuccess: (result) => {
			if (result.sent > 0) {
				toast.success("Test notification sent", {
					description: `Sent to ${result.sent} ${result.sent === 1 ? "device" : "devices"}.`,
				});
				return;
			}
			toast.error("No notification was delivered", {
				description:
					result.skipped > 0
						? "Notifications are turned off for your account."
						: "Try turning notifications off and on again.",
			});
		},
		onError: (error) => {
			toast.error("Couldn't send a test notification", {
				description: error.message,
			});
		},
	});

	if (!hasAthlete) {
		return (
			<Card className="max-w-180">
				<CardHeader>
					<CardTitle>Notifications</CardTitle>
					<CardDescription>
						You're signed in as an admin and don't have a personal athlete
						profile, so there's nothing to notify you about yet.
					</CardDescription>
				</CardHeader>
			</Card>
		);
	}

	const isOn =
		notifications.permission === "granted" &&
		notifications.subscribed &&
		notifications.isEnabled();
	const blocker = getPushBlocker(notifications);
	const isBusy = notifications.isLoading || notifications.isPending;

	const onToggleAll = async (checked: boolean) => {
		if (checked) {
			await notifications.enable();
			return;
		}
		if (await notifications.disable()) {
			await notifications.setPreference(NOTIFICATION_SCOPE_ALL, false);
		}
	};

	return (
		<div className="flex w-full max-w-180 flex-col gap-5">
			<Card className="gap-0 py-0 md:py-0">
				<CardHeader className="pt-5 pb-1 max-md:hidden">
					<CardTitle className="text-[15px] leading-none">
						Notifications
					</CardTitle>
					<CardDescription className="text-[13px]">
						Choose what the club sends to this device.
					</CardDescription>
				</CardHeader>
				<CardContent className="divide-y px-0 md:px-0">
					<PreferenceRow
						id="notifications-all"
						title="Push notifications"
						description="Practice changes, regatta updates and messages from your groups."
						checked={isOn}
						disabled={isBusy || (!isOn && blocker !== null)}
						onCheckedChange={onToggleAll}
					/>
					{blocker && !notifications.isLoading && (
						<p className="px-4 py-3 text-sm text-muted-foreground md:px-5 md:text-[13px]">
							{blocker}
						</p>
					)}
					<PreferenceRow
						id="notifications-schedule"
						title="Schedule changes"
						description="Practices moved or cancelled, regatta updates and RSVP reminders."
						checked={
							isOn && notifications.isEnabled(NOTIFICATION_SCOPE_SCHEDULE)
						}
						disabled={!isOn || isBusy}
						onCheckedChange={(checked) =>
							notifications.setPreference(NOTIFICATION_SCOPE_SCHEDULE, checked)
						}
					/>
					<PreferenceRow
						id="notifications-activities"
						title="New activities"
						description="Rows that arrive from a connected app or that a coach logs for you."
						checked={
							isOn && notifications.isEnabled(NOTIFICATION_SCOPE_ACTIVITIES)
						}
						disabled={!isOn || isBusy}
						onCheckedChange={(checked) =>
							notifications.setPreference(
								NOTIFICATION_SCOPE_ACTIVITIES,
								checked,
							)
						}
					/>
				</CardContent>
				<CardFooter className="flex-wrap justify-between gap-3 border-t p-4 [.border-t]:pt-4 md:gap-4 md:px-5">
					<p className="text-[13px] text-muted-foreground max-md:hidden">
						Sends a notification to every device where you've turned them on.
					</p>
					<Button
						variant="outline"
						onClick={() => sendTest.mutate()}
						disabled={!isOn || sendTest.isPending}
						className="w-full md:w-auto"
					>
						{sendTest.isPending && <Loader2 className="animate-spin" />}
						Send test notification
					</Button>
					<p className="text-[15px] text-muted-foreground md:hidden">
						Mute an individual chat from the bell at the top of that
						conversation.
					</p>
				</CardFooter>
			</Card>
			<p className="text-[13px] text-muted-foreground max-md:hidden">
				Mute an individual chat from the bell at the top of that conversation.
			</p>
		</div>
	);
};

function getPushBlocker({
	needsHomeScreen,
	supported,
	configured,
	permission,
}: {
	needsHomeScreen: boolean;
	supported: boolean;
	configured: boolean;
	permission: NotificationPermissionState;
}) {
	if (needsHomeScreen) {
		return "Notifications only work from the app on your home screen. Tap Share, then Add to Home Screen, and turn them on there.";
	}
	if (!supported) {
		return "This browser doesn't support push notifications.";
	}
	if (!configured) {
		return "Push notifications haven't been configured on the server yet.";
	}
	if (permission === "denied") {
		return "Notifications are blocked for this site. Allow them in your browser settings, then try again.";
	}
	return null;
}
