"use client";

import {
	Drawer,
	DrawerCloseButton,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import type { Programs } from "@/lib/trpc/types";
import type { GroupFormValues } from "@/schemas";
import { GroupForm } from "../GroupForm/GroupForm";

interface GroupCreateDrawerProps {
	isOpen: boolean;
	programs: Programs;
	onClose: () => void;
	onSubmit: (data: GroupFormValues) => Promise<void>;
}

export const GroupCreateDrawer = ({
	isOpen,
	programs,
	onClose,
	onSubmit,
}: GroupCreateDrawerProps) => (
	<Drawer
		open={isOpen}
		onOpenChange={(open) => !open && onClose()}
		direction="right"
	>
		<DrawerContent>
			<DrawerHeader className="flex flex-row items-center justify-between border-b pl-6">
				<div>
					<DrawerTitle className="text-[22px] font-bold tracking-[-0.3px]">
						New group
					</DrawerTitle>
					<DrawerDescription className="text-[13px]">
						Groups fill automatically from RCA memberships
					</DrawerDescription>
				</div>
				<DrawerCloseButton />
			</DrawerHeader>
			<div className="flex-1 overflow-y-auto p-6">
				{isOpen && (
					<GroupForm
						programs={programs}
						onSubmit={onSubmit}
						onCancel={onClose}
					/>
				)}
			</div>
		</DrawerContent>
	</Drawer>
);
