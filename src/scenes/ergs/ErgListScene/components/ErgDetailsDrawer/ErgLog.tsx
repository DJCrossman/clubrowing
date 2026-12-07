import { Gauge, Wrench } from "lucide-react";
import { DateTime } from "luxon";
import { DetailTiles, SectionLabel } from "@/components/drawer-details";
import { Button } from "@/components/ui/button";
import type { Erg } from "@/lib/trpc/types";
import { ErgLogEmpty } from "./ErgLogEmpty";
import { ErgLogEntry } from "./ErgLogEntry";

interface ErgLogProps {
	log: Erg["log"];
	lastReading: Erg["lastReading"];
	sinceLastService: Erg["sinceLastService"];
	canLog: boolean;
	onOpenMetersForm: () => void;
	onOpenServiceForm: () => void;
}

export const ErgLog = ({
	log,
	lastReading,
	sinceLastService,
	canLog,
	onOpenMetersForm,
	onOpenServiceForm,
}: ErgLogProps) => (
	<div className="space-y-3">
		<SectionLabel
			action={
				canLog &&
				log.length > 0 && (
					<div className="flex gap-2">
						<Button variant="outline" onClick={onOpenMetersForm}>
							<Gauge />
							Log meters
						</Button>
						<Button variant="outline" onClick={onOpenServiceForm}>
							<Wrench />
							Log service
						</Button>
					</div>
				)
			}
		>
			Log
		</SectionLabel>
		{log.length === 0 && (
			<ErgLogEmpty
				canLog={canLog}
				onOpenMetersForm={onOpenMetersForm}
				onOpenServiceForm={onOpenServiceForm}
			/>
		)}
		{log.length > 0 && (
			<>
				<DetailTiles>
					{lastReading && (
						<div className="flex flex-col gap-1 rounded-xl border bg-background px-3.5 py-3">
							<span className="text-[13px] text-muted-foreground">
								Last reading
							</span>
							<span className="text-[17px] font-semibold tabular-nums">
								{lastReading.meters.toLocaleString("en-US")} m
							</span>
							<span className="text-[13px] text-muted-foreground">
								as of{" "}
								{DateTime.fromISO(lastReading.date).toFormat("MMM d, yyyy")}
							</span>
						</div>
					)}
					{sinceLastService && (
						<div className="flex flex-col gap-1 rounded-xl border bg-background px-3.5 py-3">
							<span className="text-[13px] text-muted-foreground">
								Since last service
							</span>
							{sinceLastService.meters !== null && (
								<span className="text-[17px] font-semibold tabular-nums">
									{sinceLastService.meters.toLocaleString("en-US")} m
								</span>
							)}
							<span className="text-[13px] text-muted-foreground">
								Serviced{" "}
								{DateTime.fromISO(sinceLastService.serviceDate).toFormat(
									"MMM d, yyyy",
								)}
							</span>
						</div>
					)}
				</DetailTiles>
				<ul aria-label="Log entries">
					{log.map((entry) => (
						<ErgLogEntry key={entry.id} entry={entry} />
					))}
				</ul>
			</>
		)}
	</div>
);
