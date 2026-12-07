import { Gauge, Wrench } from "lucide-react";
import { DateTime } from "luxon";
import { Badge } from "@/components/ui/badge";
import type { Erg } from "@/lib/trpc/types";
import { ergServiceTypeLabels } from "../../utils/ergServiceTypeLabels";

interface ErgLogEntryProps {
	entry: Erg["log"][number];
}

export const ErgLogEntry = ({ entry }: ErgLogEntryProps) => (
	<li className="flex items-start gap-3 border-t py-3">
		<span
			aria-hidden
			className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground"
		>
			{entry.kind === "meters" && <Gauge className="size-4" />}
			{entry.kind === "service" && <Wrench className="size-4" />}
		</span>
		<div className="flex min-w-0 flex-1 flex-col gap-0.5">
			<div className="flex items-center gap-2">
				<span className="text-[15px] font-semibold tabular-nums">
					{entry.kind === "meters" &&
						entry.meters !== null &&
						`${entry.meters.toLocaleString("en-US")} m`}
					{entry.serviceType && ergServiceTypeLabels[entry.serviceType]}
				</span>
				{entry.kind === "service" && (
					<Badge variant="secondary" className="rounded-full">
						Service
					</Badge>
				)}
			</div>
			<span className="text-[13px] text-muted-foreground tabular-nums">
				{[
					DateTime.fromISO(entry.date).toFormat("MMM d, yyyy"),
					entry.loggedBy,
					entry.kind === "service" &&
						entry.meters !== null &&
						`at ${entry.meters.toLocaleString("en-US")} m`,
					entry.costCents !== null &&
						`$${(entry.costCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`,
				]
					.filter(Boolean)
					.join(" · ")}
			</span>
			{entry.note && (
				<span className="text-[13px] text-subtle-foreground">{entry.note}</span>
			)}
		</div>
	</li>
);
