"use client";

import { IconPencil, IconTreadmill } from "@tabler/icons-react";
import { useState } from "react";
import { ActivityTable } from "@/components/activities";
import {
	DetailTile,
	DetailTiles,
	SectionLabel,
} from "@/components/drawer-details";
import { Button } from "@/components/ui/button";
import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { useCurrentUser } from "@/hooks/useAuth";
import { formatDistance } from "@/lib/formatters";
import type { Activities, Athletes, Erg } from "@/lib/trpc/types";
import type {
	CreateErg,
	LogErgMeters,
	LogErgService,
	UpdateErg,
} from "@/schemas";
import { ErgForm } from "../ErgForm/ErgForm";
import { ErgLogMetersForm } from "../ErgLogMetersForm/ErgLogMetersForm";
import { ErgLogServiceForm } from "../ErgLogServiceForm/ErgLogServiceForm";
import { ErgLog } from "./ErgLog";

interface ErgDetailsDrawerProps {
	isOpen: boolean;
	erg: Erg | null;
	activities: Activities;
	athletes?: Athletes;
	readingError?: string;
	onClose: () => void;
	onSubmit: (data: UpdateErg) => Promise<void> | void;
	onMark: () => void;
	onLogMeters: (data: LogErgMeters) => Promise<void>;
	onLogService: (data: LogErgService) => Promise<void>;
	isMarking: boolean;
}

export const ErgDetailsDrawer = ({
	isOpen,
	erg,
	activities,
	athletes,
	readingError,
	onClose,
	onSubmit,
	onMark,
	onLogMeters,
	onLogService,
	isMarking,
}: ErgDetailsDrawerProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [logForm, setLogForm] = useState<"meters" | "service" | null>(null);
	const { isAdmin } = useCurrentUser();

	const handleClose = () => {
		setIsEditing(false);
		setLogForm(null);
		onClose();
	};

	const handleSubmit = async (data: CreateErg) => {
		if (!erg) return;

		await onSubmit({
			...data,
			id: erg.id,
		});
		setIsEditing(false);
	};

	if (!erg) {
		return null;
	}

	return (
		<Drawer
			open={isOpen}
			onOpenChange={(open) => !open && handleClose()}
			direction="right"
		>
			<DrawerContent>
				{logForm === "meters" && (
					<ErgLogMetersForm
						ergId={erg.id}
						ergName={erg.name}
						lastReading={erg.lastReading}
						readingError={readingError}
						onSubmit={async (data) => {
							await onLogMeters(data);
							setLogForm(null);
						}}
						onCancel={() => setLogForm(null)}
					/>
				)}
				{logForm === "service" && (
					<ErgLogServiceForm
						ergId={erg.id}
						ergName={erg.name}
						onSubmit={async (data) => {
							await onLogService(data);
							setLogForm(null);
						}}
						onCancel={() => setLogForm(null)}
					/>
				)}
				{!logForm && (
					<DrawerHeader className="flex flex-row flex-wrap items-center gap-3 max-md:border-b max-md:px-5 md:gap-x-4 md:gap-y-2 md:px-6 md:pb-0">
						<span className="flex-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase max-md:hidden">
							ERG
						</span>
						<div className="flex min-w-0 items-center gap-3 max-md:flex-1 md:order-last md:basis-full md:gap-4">
							<span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground md:size-13">
								<IconTreadmill className="size-6 md:size-6.5" />
							</span>
							<div className="min-w-0">
								<DrawerTitle className="truncate text-xl font-bold tracking-tight md:text-[22px]">
									{erg.name}
								</DrawerTitle>
								<DrawerDescription>
									ERG details and activity history
								</DrawerDescription>
							</div>
						</div>
						<DrawerCloseButton />
					</DrawerHeader>
				)}
				{isEditing && (
					<ErgForm
						athletes={athletes}
						defaultValues={{
							name: erg.name,
							manufacturer: erg.manufacturer,
							serialNumber: erg.serialNumber ?? undefined,
							firmwareVersion: erg.firmwareVersion ?? undefined,
							hardwareVersion: erg.hardwareVersion ?? undefined,
							dataCode: erg.dataCode ?? undefined,
							ownership: erg.ownership,
							ownerId: erg.owner?.id ?? null,
						}}
						onCancel={() => setIsEditing(false)}
						onSubmit={handleSubmit}
					/>
				)}
				{!isEditing && !logForm && (
					<>
						<div className="flex flex-1 flex-col gap-5.5 overflow-y-auto px-5 pt-4 pb-5 md:gap-5 md:px-6 md:pt-5 md:pb-6">
							<div className="space-y-3">
								<SectionLabel>Details</SectionLabel>
								<DetailTiles>
									<div className="col-span-2 flex items-center gap-3 rounded-xl border bg-background px-3.5 py-3">
										<div className="flex min-w-0 flex-1 flex-col gap-1">
											<span className="text-[13px] text-muted-foreground">
												Ownership
											</span>
											<span className="text-[17px] font-semibold">
												{erg.ownership === "club" && "Club"}
												{erg.ownership === "personal" &&
													`Personal · ${erg.owner?.name}`}
											</span>
										</div>
										{erg.canMark && (
											<Button
												variant="outline"
												disabled={isMarking}
												onClick={onMark}
											>
												My erg
											</Button>
										)}
									</div>
									<DetailTile label="Manufacturer">
										{erg.manufacturer.toUpperCase()}
									</DetailTile>
									<DetailTile label="Serial Number">
										{erg.serialNumber || "Not specified"}
									</DetailTile>
									<DetailTile label="Firmware Version">
										{erg.firmwareVersion || "Not specified"}
									</DetailTile>
									<DetailTile label="Hardware Version">
										{erg.hardwareVersion || "Not specified"}
									</DetailTile>
									<DetailTile label="Data Code">
										{erg.dataCode || "Not specified"}
									</DetailTile>
									<DetailTile label="Total distance">
										{formatDistance(erg.meters)}
									</DetailTile>
								</DetailTiles>
							</div>
							<ErgLog
								log={erg.log}
								lastReading={erg.lastReading}
								sinceLastService={erg.sinceLastService}
								canLog={isAdmin}
								onOpenMetersForm={() => setLogForm("meters")}
								onOpenServiceForm={() => setLogForm("service")}
							/>
							<div className="space-y-3">
								<SectionLabel>Activities</SectionLabel>
								<div className="overflow-x-auto **:data-[slot=table-head]:h-8 **:data-[slot=table-cell]:h-11 **:data-[slot=table-head]:px-1 **:data-[slot=table-cell]:px-1 **:data-[slot=table-head]:first:pl-0 **:data-[slot=table-cell]:first:pl-0 **:data-[slot=table-head]:last:pr-0 **:data-[slot=table-cell]:last:pr-0">
									<ActivityTable
										data={activities}
										showColumns={[
											"startDate",
											"name",
											"athlete.name",
											"isStrava",
										]}
										shouldShowHeading={false}
									/>
								</div>
							</div>
						</div>
						{isAdmin && (
							<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
								<Button
									className="max-md:flex-1"
									onClick={() => setIsEditing(true)}
								>
									<IconPencil />
									Edit
								</Button>
							</DrawerFooter>
						)}
					</>
				)}
			</DrawerContent>
		</Drawer>
	);
};
