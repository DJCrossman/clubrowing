"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DoneStepProps {
	isAdmin: boolean;
	isFinishing: boolean;
	canInstall: boolean;
	canInstallFromShareMenu: boolean;
	onInstall: () => Promise<boolean>;
	onFinish: () => void;
}

export function DoneStep({
	isAdmin,
	isFinishing,
	canInstall,
	canInstallFromShareMenu,
	onInstall,
	onFinish,
}: DoneStepProps) {
	return (
		<div className="space-y-4 text-center">
			<div className="flex justify-center">
				<CheckCircle2 className="h-12 w-12 text-primary" />
			</div>
			<div className="space-y-2">
				<h1 className="text-2xl font-semibold tracking-[-0.4px]">
					You're all set
				</h1>
				<p className="text-muted-foreground md:text-sm">
					{isAdmin
						? "Your profile is ready."
						: "Your profile is ready. You can connect more apps any time from Settings → Apps."}
				</p>
			</div>
			{canInstall && (
				<p className="text-sm text-muted-foreground">
					Install the app to open it from your home screen like any other app.
				</p>
			)}
			{canInstallFromShareMenu && (
				<p className="text-sm text-muted-foreground">
					To install the app, tap Share, then Add to Home Screen.
				</p>
			)}
			<div className="flex items-center justify-center gap-2">
				{canInstall && (
					<Button
						variant="outline"
						onClick={async () => {
							if (await onInstall()) onFinish();
						}}
					>
						Install app
					</Button>
				)}
				<Button onClick={onFinish} disabled={isFinishing}>
					{isFinishing ? "Finishing…" : "Go to app"}
				</Button>
			</div>
		</div>
	);
}
