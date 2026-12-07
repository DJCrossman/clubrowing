import { Gauge, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErgLogEmptyProps {
	canLog: boolean;
	onOpenMetersForm: () => void;
	onOpenServiceForm: () => void;
}

export const ErgLogEmpty = ({
	canLog,
	onOpenMetersForm,
	onOpenServiceForm,
}: ErgLogEmptyProps) => (
	<div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-5 text-center">
		<span
			aria-hidden
			className="flex size-10 items-center justify-center rounded-full bg-muted text-foreground"
		>
			<Gauge className="size-5" />
		</span>
		<p className="mt-1 text-[15px] font-semibold">No log entries yet</p>
		<p className="max-w-70 text-sm text-muted-foreground">
			Log the lifetime meters from the monitor or a service to start tracking
			this ERG's wear.
		</p>
		{canLog && (
			<div className="mt-2 flex gap-2">
				<Button variant="outline" onClick={onOpenMetersForm}>
					<Gauge />
					Log meters
				</Button>
				<Button variant="outline" onClick={onOpenServiceForm}>
					<Wrench />
					Log service
				</Button>
			</div>
		)}
	</div>
);
