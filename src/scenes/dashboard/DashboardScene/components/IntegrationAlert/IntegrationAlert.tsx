"use client";

import { Plug, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
	Alert,
	AlertDescription,
	AlertIcon,
	AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useAuth";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const DISMISSED_STORAGE_KEY = "dashboard.integrationAlert.dismissed";

export const IntegrationAlert = ({ className }: { className?: string }) => {
	const { user, hasAthlete } = useCurrentUser();
	const [dismissedSignature, setDismissedSignature] = useState<string | null>(
		null,
	);

	useEffect(() => {
		setDismissedSignature(window.localStorage.getItem(DISMISSED_STORAGE_KEY));
	}, []);

	if (!hasAthlete) return null;

	const missing: string[] = [];
	if (!user.concept2Connected) missing.push("Concept2");
	if (!user.stravaConnected) missing.push("Strava");
	if (!user.rcaConnected) missing.push("RCA");

	const signature = missing.join(",");

	if (missing.length === 0 || dismissedSignature === signature) return null;

	const onDismiss = () => {
		window.localStorage.setItem(DISMISSED_STORAGE_KEY, signature);
		setDismissedSignature(signature);
	};

	const missingLabel =
		missing.length <= 2
			? missing.join(" and ")
			: `${missing.slice(0, -1).join(", ")}, and ${missing[missing.length - 1]}`;

	return (
		<Alert
			className={cn("relative p-3.5 pr-12 pb-2.5 md:p-4 md:pr-13", className)}
		>
			<AlertIcon>
				<Plug />
			</AlertIcon>
			<AlertTitle>Connect your training data</AlertTitle>
			<AlertDescription>
				<span>
					Link your {missingLabel}{" "}
					{missing.length === 1 ? "account" : "accounts"} to automatically sync
					activities to your dashboard.
				</span>
				<Link
					href={routes.settings.apps()}
					className="inline-flex min-h-11 items-center text-[15px] font-semibold text-foreground underline underline-offset-4 md:min-h-0 md:text-[13px]"
				>
					Connect now
				</Link>
			</AlertDescription>
			<Button
				variant="ghost"
				size="icon"
				className="absolute top-1.5 right-1.5"
				onClick={onDismiss}
				aria-label="Dismiss"
			>
				<X className="size-4" />
			</Button>
		</Alert>
	);
};
