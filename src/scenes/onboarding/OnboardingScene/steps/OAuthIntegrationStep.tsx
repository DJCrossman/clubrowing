"use client";

import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApplicationIcon } from "@/components/integrations/application-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type OAuthProvider = "strava" | "concept2";

const PROVIDER_CONFIG: Record<
	OAuthProvider,
	{ name: string; description: string }
> = {
	strava: {
		name: "Strava",
		description:
			"Connect your Strava account to sync activities and training data.",
	},
	concept2: {
		name: "Concept2",
		description:
			"Sync your erg workouts and performance data from Concept2 Logbook.",
	},
};

interface OAuthIntegrationStepProps {
	provider: OAuthProvider;
	connected: boolean;
	isSyncing: boolean;
	onSync: (options: {
		onSuccess: () => void;
		onError: (error: { message: string }) => void;
	}) => void;
	onContinue: () => void;
	onSkip: () => void;
	onBack?: () => void;
}

export function OAuthIntegrationStep({
	provider,
	connected,
	isSyncing,
	onSync,
	onContinue,
	onSkip,
	onBack,
}: OAuthIntegrationStepProps) {
	const config = PROVIDER_CONFIG[provider];
	const returnTo = `/onboarding?step=${provider}`;
	const authorizeUrl = `/api/v1/${provider}/authorize?returnTo=${encodeURIComponent(returnTo)}`;

	const handleSync = () => {
		onSync({
			onSuccess: () => {
				toast.success(`Syncing ${config.name}`, {
					description: "New activities will appear shortly.",
				});
			},
			onError: (error) => {
				toast.error(`${config.name} sync failed`, {
					description: error.message,
				});
			},
		});
	};

	return (
		<div className="space-y-6">
			<div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-6 md:gap-y-1">
				<div className="md:row-span-2">
					<ApplicationIcon id={provider} />
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<h1 className="text-2xl font-semibold tracking-[-0.4px]">
						{config.name}
					</h1>
					<Badge
						variant="secondary"
						className={cn(connected && "bg-success-tint text-success")}
					>
						{connected ? "Connected" : "Not connected"}
					</Badge>
				</div>
				<p className="col-span-2 text-sm text-muted-foreground md:col-span-1 md:col-start-2">
					{config.description}
				</p>
			</div>

			{connected ? (
				<div className="space-y-3">
					<p className="text-sm text-muted-foreground">
						Your {config.name} account is connected. Sync now to import your
						recent activities.
					</p>
					<Button
						type="button"
						variant="secondary"
						onClick={handleSync}
						disabled={isSyncing}
					>
						{isSyncing ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								Syncing…
							</>
						) : (
							"Sync now"
						)}
					</Button>
				</div>
			) : (
				<p className="text-sm text-muted-foreground">
					Connect your {config.name} account to import your activities.
				</p>
			)}

			<div className="flex items-start justify-between gap-2">
				{onBack ? (
					<Button type="button" variant="ghost" onClick={onBack}>
						Back
					</Button>
				) : (
					<span />
				)}
				{connected && (
					<Button type="button" onClick={onContinue}>
						Continue
					</Button>
				)}
				{!connected && (
					<div className="flex flex-wrap justify-end gap-2">
						<Button type="button" variant="outline" onClick={onSkip}>
							Skip for now
						</Button>
						<Button render={<a href={authorizeUrl}>Connect {config.name}</a>} />
					</div>
				)}
			</div>
		</div>
	);
}
