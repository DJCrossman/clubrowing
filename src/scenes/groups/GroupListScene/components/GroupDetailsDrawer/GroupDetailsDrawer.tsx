"use client";

import { IconPencil, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import type React from "react";
import { useState } from "react";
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
import { routes } from "@/lib/routes";
import type { Athletes, Group, Programs } from "@/lib/trpc/types";
import type {
	AddGroupMembersInput,
	RemoveGroupMemberInput,
	UpdateGroup,
} from "@/schemas";
import { GroupForm } from "../GroupForm/GroupForm";
import { GroupTile } from "../GroupTile/GroupTile";
import { ProgramPopover } from "../ProgramHoverCard/ProgramPopover";
import { AddGroupMembersPicker } from "./AddGroupMembersPicker";
import { GroupMemberList } from "./GroupMemberList";

interface GroupDetailsDrawerProps {
	isOpen: boolean;
	group: Group | null;
	programs: Programs;
	athletes: Athletes;
	canEdit: boolean;
	onClose: () => void;
	onSubmit: (data: UpdateGroup) => Promise<void>;
	onDelete: (id: string) => Promise<void>;
	onAddMembers: (input: AddGroupMembersInput) => Promise<void>;
	onRemoveMember: (input: RemoveGroupMemberInput) => Promise<void>;
}

export const GroupDetailsDrawer = ({
	isOpen,
	group,
	programs,
	athletes,
	canEdit,
	onClose,
	onSubmit,
	onDelete,
	onAddMembers,
	onRemoveMember,
}: GroupDetailsDrawerProps) => {
	const [isEditing, setIsEditing] = useState(false);
	const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	if (!group) {
		return null;
	}

	const includedPrograms = programs.filter((program) =>
		group.programs.some(({ id }) => id === program.id),
	);
	const handAddedCount = group.members.filter(
		(member) => member.isAddedByHand,
	).length;

	return (
		<Drawer
			open={isOpen}
			onOpenChange={(open) => {
				if (open) return;
				setIsEditing(false);
				setIsConfirmingDelete(false);
				onClose();
			}}
			direction="right"
		>
			<DrawerContent>
				<DrawerHeader className="flex flex-row items-center justify-between gap-3 border-b pl-6 md:gap-3">
					<GroupTile name={group.name} className="rounded-[13px]" />
					<div className="min-w-0 flex-1">
						<DrawerTitle className="truncate text-[22px] font-bold tracking-[-0.3px]">
							{group.name}
						</DrawerTitle>
						<DrawerDescription className="text-[13px]">
							{group.memberCount}{" "}
							{group.memberCount === 1 ? "member" : "members"} ·{" "}
							<Link
								href={routes.groups.detail(group.id)}
								className="underline underline-offset-4 hover:text-foreground"
							>
								Open group
							</Link>
						</DrawerDescription>
					</div>
					<DrawerCloseButton />
				</DrawerHeader>
				<div className="flex-1 space-y-8 overflow-y-auto p-6">
					<section className="space-y-4">
						<div className="flex items-center gap-2">
							<h3 className="text-sm font-semibold">Details</h3>
							{canEdit && !isEditing && (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									className="ml-auto"
									onClick={() => setIsEditing(true)}
								>
									<IconPencil />
									Edit
								</Button>
							)}
						</div>
						{isEditing ? (
							<GroupForm
								initialValues={{
									name: group.name,
									programIds: group.programs.map(({ id }) => id),
								}}
								programs={programs}
								onSubmit={async (data) => {
									await onSubmit({ id: group.id, ...data });
									setIsEditing(false);
								}}
								onCancel={() => setIsEditing(false)}
							/>
						) : (
							<dl className="space-y-4">
								<DetailRow label="Auto-include RCA memberships">
									{includedPrograms.length ? (
										<div className="flex flex-wrap gap-2 pt-1">
											{includedPrograms.map((program) => (
												<ProgramPopover key={program.id} program={program}>
													<Button
														type="button"
														variant="outline"
														className="rounded-lg border-input px-3 md:h-[26px] md:rounded-md md:px-2 md:text-xs"
													>
														{program.name}
													</Button>
												</ProgramPopover>
											))}
										</div>
									) : (
										<span className="text-muted-foreground">
											{group.members.length === 0 &&
												"None selected, so the group has no members."}
											{group.members.length > 0 && "None selected"}
										</span>
									)}
								</DetailRow>
							</dl>
						)}
					</section>
					{!isEditing && (
						<section className="space-y-3">
							<div className="flex items-center gap-2">
								<h3 className="text-sm font-semibold">Members</h3>
								{handAddedCount > 0 && (
									<span className="text-muted-foreground text-xs">
										{handAddedCount} added by hand
									</span>
								)}
								{canEdit && (
									<AddGroupMembersPicker
										athletes={athletes.filter(
											(athlete) =>
												!athlete.groups.some(({ id }) => id === group.id),
										)}
										onAdd={(athleteIds) =>
											onAddMembers({ groupId: group.id, athleteIds })
										}
									/>
								)}
							</div>
							<GroupMemberList
								members={group.members}
								groupName={group.name}
								canRemove={canEdit}
								onRemove={(athleteId) =>
									onRemoveMember({ groupId: group.id, athleteId })
								}
							/>
						</section>
					)}
				</div>
				{canEdit && !isEditing && (
					<DrawerFooter className="flex-row items-center justify-end border-t px-6">
						{isConfirmingDelete && (
							<>
								<span className="mr-auto text-sm">Delete this group?</span>
								<Button
									type="button"
									variant="outline"
									onClick={() => setIsConfirmingDelete(false)}
								>
									Cancel
								</Button>
								<Button
									type="button"
									variant="destructive"
									disabled={isDeleting}
									onClick={async () => {
										setIsDeleting(true);
										try {
											await onDelete(group.id);
										} finally {
											setIsDeleting(false);
										}
									}}
								>
									Delete
								</Button>
							</>
						)}
						{!isConfirmingDelete && (
							<Button
								type="button"
								variant="outline"
								onClick={() => setIsConfirmingDelete(true)}
							>
								<IconTrash />
								Delete group
							</Button>
						)}
					</DrawerFooter>
				)}
			</DrawerContent>
		</Drawer>
	);
};

const DetailRow = ({
	label,
	children,
}: React.PropsWithChildren<{ label: string }>) => (
	<div>
		<dt className="text-xs text-muted-foreground">{label}</dt>
		<dd className="text-sm">{children}</dd>
	</div>
);
