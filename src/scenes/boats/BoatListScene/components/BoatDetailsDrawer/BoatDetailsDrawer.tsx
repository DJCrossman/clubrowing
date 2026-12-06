"use client";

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
import {
	formatManufacturer,
	formatMeters,
	formatSeatCode,
	formatSeatSetup,
	formatWeightRange,
} from "@/lib/formatters";
import type { Activities, Boat } from "@/lib/trpc/types";
import type { CreateBoat, UpdateBoat } from "@/schemas";
import { BoatForm } from "../BoatForm/BoatForm";

interface BoatDetailsDrawerProps {
	isOpen: boolean;
	boat: Boat | null;
	activities: Activities;
	onClose: () => void;
	onSubmit: (data: UpdateBoat) => Promise<void> | void;
}

export const BoatDetailsDrawer = ({
	isOpen,
	boat,
	activities,
	onClose,
	onSubmit,
}: BoatDetailsDrawerProps) => {
	const [isEditing, setIsEditing] = useState(false);

	const handleClose = () => {
		setIsEditing(false);
		onClose();
	};

	const handleSubmit = async (data: CreateBoat) => {
		if (!boat) return;

		await onSubmit({
			...data,
			id: boat.id,
		});
		setIsEditing(false);
	};

	if (!boat) {
		return null;
	}

	return (
		<Drawer
			open={isOpen}
			onOpenChange={(open) => !open && handleClose()}
			direction="right"
		>
			<DrawerContent>
				<DrawerHeader className="flex flex-row flex-wrap items-center gap-3 max-md:border-b max-md:px-5 md:gap-x-4 md:gap-y-2 md:px-6 md:pb-0">
					<span className="flex-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase max-md:hidden">
						Boat
					</span>
					<div className="flex min-w-0 items-center gap-3 max-md:flex-1 md:order-last md:basis-full md:gap-4">
						<span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-base font-bold text-foreground md:size-13 md:text-lg">
							{formatSeatCode(boat)}
						</span>
						<div className="min-w-0">
							<DrawerTitle className="truncate text-xl font-bold tracking-tight md:text-[22px]">
								{boat.name}
							</DrawerTitle>
							<DrawerDescription>
								{formatManufacturer(boat.manufacturer)} · {formatRigging(boat)}
							</DrawerDescription>
						</div>
					</div>
					<DrawerCloseButton />
				</DrawerHeader>
				{isEditing && (
					<BoatForm
						initialValues={boat}
						onCancel={() => setIsEditing(false)}
						onSubmit={handleSubmit}
					/>
				)}
				{!isEditing && (
					<>
						<div className="flex flex-1 flex-col gap-5.5 overflow-y-auto px-5 pt-4 pb-5 md:gap-5 md:px-6 md:pt-5 md:pb-6">
							<DetailTiles>
								<DetailTile label="Manufacturer">
									{formatManufacturer(boat.manufacturer)}
								</DetailTile>
								<DetailTile label="Seats">{formatSeatSetup(boat)}</DetailTile>
								<DetailTile label="Rigging">{formatRigging(boat)}</DetailTile>
								<DetailTile label="Weight Range">
									{formatWeightRange(boat.weightRange)}
								</DetailTile>
								<DetailTile label="Meters rowed" className="col-span-2">
									{formatMeters(boat.meters)}
								</DetailTile>
							</DetailTiles>
							<div className="space-y-3">
								<SectionLabel>Recent activity</SectionLabel>
								<div className="overflow-x-auto **:data-[slot=table-head]:h-8 **:data-[slot=table-cell]:h-11 **:data-[slot=table-head]:px-1 **:data-[slot=table-cell]:px-1 **:data-[slot=table-head]:first:pl-0 **:data-[slot=table-cell]:first:pl-0 **:data-[slot=table-head]:last:pr-0 **:data-[slot=table-cell]:last:pr-0">
									<ActivityTable
										data={activities}
										showColumns={[
											"startDate",
											"name",
											"athlete.name",
											"isStrava",
											"score",
										]}
										shouldShowHeading={false}
									/>
								</div>
							</div>
						</div>
						<DrawerFooter className="flex-row border-t px-5 md:justify-end md:px-6">
							<Button
								className="max-md:flex-1"
								onClick={() => setIsEditing(true)}
							>
								Edit boat
							</Button>
						</DrawerFooter>
					</>
				)}
			</DrawerContent>
		</Drawer>
	);
};

const formatRigging = ({ rigging }: Pick<Boat, "rigging">) =>
	rigging.charAt(0).toUpperCase() + rigging.slice(1);
