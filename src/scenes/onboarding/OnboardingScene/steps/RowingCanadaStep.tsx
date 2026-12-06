"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ApplicationIcon } from "@/components/integrations/application-icon";
import { RowingCanadaDescription } from "@/components/integrations/rowing-canada-description";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface RowingCanadaStepProps {
	connected: boolean;
	isConnecting: boolean;
	isSyncing: boolean;
	onConnect: (credentials: {
		username: string;
		password: string;
	}) => Promise<unknown>;
	onSync: () => void;
	onContinue: () => void;
	onSkip: () => void;
	onBack?: () => void;
	onConnected: () => Promise<void> | void;
}

export function RowingCanadaStep({
	connected,
	isConnecting,
	isSyncing,
	onConnect,
	onSync,
	onContinue,
	onSkip,
	onBack,
	onConnected,
}: RowingCanadaStepProps) {
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		if (connected) {
			onContinue();
			return;
		}
		setError(null);
		try {
			await onConnect({ username, password });
			toast.success("Connected to Rowing Canada");
			setUsername("");
			setPassword("");
			onSync();
			await onConnected();
		} catch (connectError) {
			setError(
				connectError instanceof Error
					? connectError.message
					: "Could not connect. Please check your credentials.",
			);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="space-y-6">
			<div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-6 md:gap-y-1">
				<div className="md:row-span-2">
					<ApplicationIcon id="rca" />
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<h1 className="text-2xl font-semibold tracking-[-0.4px]">
						Rowing Canada
					</h1>
					<Badge
						variant="secondary"
						className={cn(connected && "bg-success-tint text-success")}
					>
						{connected ? "Connected" : "Not connected"}
					</Badge>
				</div>
				<p className="col-span-2 text-sm text-muted-foreground md:col-span-1 md:col-start-2">
					<RowingCanadaDescription />
				</p>
			</div>

			{connected ? (
				<p className="text-sm text-muted-foreground">
					Your Rowing Canada account is connected
					{isSyncing ? " and syncing now." : "."}
				</p>
			) : (
				<div className="space-y-3">
					<div className="space-y-2">
						<Label
							htmlFor="rca-username"
							className="text-[13px] font-semibold text-subtle-foreground"
						>
							Username or Member Number
						</Label>
						<Input
							id="rca-username"
							type="text"
							autoComplete="username"
							required
							value={username}
							onChange={(event) => setUsername(event.target.value)}
							disabled={isConnecting}
						/>
					</div>
					<div className="space-y-2">
						<Label
							htmlFor="rca-password"
							className="text-[13px] font-semibold text-subtle-foreground"
						>
							Password
						</Label>
						<Input
							id="rca-password"
							type="password"
							autoComplete="current-password"
							required
							value={password}
							onChange={(event) => setPassword(event.target.value)}
							disabled={isConnecting}
						/>
					</div>
					{error && (
						<p className="text-sm text-destructive" role="alert">
							{error}
						</p>
					)}
				</div>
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
						<Button type="submit" disabled={isConnecting}>
							{isConnecting && (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Connecting…
								</>
							)}
							{!isConnecting && "Connect"}
						</Button>
					</div>
				)}
			</div>
		</form>
	);
}
