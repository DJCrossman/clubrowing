import { UserPlus } from "lucide-react";
import Link from "next/link";
import {
	Alert,
	AlertDescription,
	AlertIcon,
	AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const AthleteProfilePrompt = ({ className }: { className?: string }) => (
	<Alert className={cn("p-3.5 md:p-4", className)}>
		<AlertIcon className="bg-warning-tint text-warning">
			<UserPlus />
		</AlertIcon>
		<AlertTitle>No athlete profile yet</AlertTitle>
		<AlertDescription>
			<span>
				You're signed in as an admin without an athlete profile. Create one to
				log activities, connect apps and appear on the leaderboard.
			</span>
			<Button
				variant="outline"
				size="sm"
				className="mt-2 w-fit"
				render={<Link href={routes.onboarding.start()} />}
			>
				Create athlete profile
			</Button>
		</AlertDescription>
	</Alert>
);
