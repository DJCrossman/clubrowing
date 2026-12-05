"use client";

import { Download, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
	Alert,
	AlertDescription,
	AlertIcon,
	AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const DISMISSED_STORAGE_KEY = "dashboard.installAppAlert.dismissed";

export const InstallAppAlert = ({
	canInstall,
	canInstallFromShareMenu,
	onInstall,
}: {
	canInstall: boolean;
	canInstallFromShareMenu: boolean;
	onInstall: () => void;
}) => {
	const [isDismissed, setIsDismissed] = useState(true);

	useEffect(() => {
		setIsDismissed(
			window.localStorage.getItem(DISMISSED_STORAGE_KEY) === "true",
		);
	}, []);

	if (isDismissed) return null;
	if (!canInstall && !canInstallFromShareMenu) return null;

	return (
		<Alert className="relative p-3.5 pr-12 pb-2.5 md:p-4 md:pr-13">
			<AlertIcon>
				<Download />
			</AlertIcon>
			<AlertTitle>Install the app</AlertTitle>
			<AlertDescription>
				{canInstall && (
					<>
						<span>Open it from your home screen like any other app.</span>
						<button
							type="button"
							className="inline-flex min-h-11 cursor-pointer items-center text-[15px] font-semibold text-foreground underline underline-offset-4 md:min-h-0 md:text-[13px]"
							onClick={() => onInstall()}
						>
							Install app
						</button>
					</>
				)}
				{canInstallFromShareMenu && (
					<span>
						Tap Share, then Add to Home Screen to open it like any other app.
					</span>
				)}
			</AlertDescription>
			<Button
				variant="ghost"
				size="icon"
				className="absolute top-1.5 right-1.5"
				onClick={() => {
					window.localStorage.setItem(DISMISSED_STORAGE_KEY, "true");
					setIsDismissed(true);
				}}
				aria-label="Dismiss"
			>
				<X className="size-4" />
			</Button>
		</Alert>
	);
};
