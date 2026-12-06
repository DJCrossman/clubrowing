"use client";

import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import { useDrawerContentContainer } from "@/components/ui/drawer";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import type { Athletes } from "@/lib/trpc/types";

interface AddGroupMembersPickerProps {
	athletes: Athletes;
	onAdd: (athleteIds: string[]) => Promise<void>;
}

export function AddGroupMembersPicker({
	athletes,
	onAdd,
}: AddGroupMembersPickerProps) {
	const container = useDrawerContentContainer();
	const [isOpen, setIsOpen] = useState(false);
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const [isAdding, setIsAdding] = useState(false);

	return (
		<Popover
			open={isOpen}
			onOpenChange={(open) => {
				setIsOpen(open);
				if (!open) setSelectedIds([]);
			}}
		>
			<PopoverTrigger
				render={
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="ml-auto"
					/>
				}
			>
				<IconPlus />
				Add members
			</PopoverTrigger>
			<PopoverContent
				container={container ?? undefined}
				aria-label="Add members"
				align="end"
				className="w-72 p-0"
			>
				<Command>
					<CommandInput placeholder="Search members" />
					<CommandList>
						<CommandEmpty>No members found.</CommandEmpty>
						<CommandGroup>
							{athletes
								.map((athlete) => ({
									id: athlete.id,
									name: `${athlete.nickname || athlete.firstName} ${athlete.lastName}`,
									initials:
										`${(athlete.nickname || athlete.firstName).charAt(0)}${athlete.lastName.charAt(0)}`.toUpperCase(),
									groups: athlete.groups.map((group) => group.name).join(" · "),
								}))
								.sort((a, b) => a.name.localeCompare(b.name))
								.map((candidate) => (
									<CommandItem
										key={candidate.id}
										value={candidate.name}
										onSelect={() =>
											setSelectedIds((ids) =>
												ids.includes(candidate.id)
													? ids.filter((id) => id !== candidate.id)
													: [...ids, candidate.id],
											)
										}
									>
										<Checkbox
											checked={selectedIds.includes(candidate.id)}
											tabIndex={-1}
											className="pointer-events-none [&_svg]:text-primary-foreground!"
										/>
										<Avatar className="size-8">
											<AvatarFallback className="text-xs font-semibold">
												{candidate.initials}
											</AvatarFallback>
										</Avatar>
										<div className="min-w-0 flex-1">
											<p className="truncate text-sm font-medium">
												{candidate.name}
											</p>
											<p className="text-muted-foreground truncate text-xs">
												{candidate.groups || "No groups"}
											</p>
										</div>
									</CommandItem>
								))}
						</CommandGroup>
					</CommandList>
				</Command>
				<div className="flex justify-end gap-2 border-t p-2">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							setSelectedIds([]);
							setIsOpen(false);
						}}
					>
						Cancel
					</Button>
					<Button
						type="button"
						size="sm"
						disabled={selectedIds.length === 0 || isAdding}
						onClick={async () => {
							setIsAdding(true);
							try {
								await onAdd(selectedIds);
								setSelectedIds([]);
								setIsOpen(false);
							} finally {
								setIsAdding(false);
							}
						}}
					>
						{selectedIds.length === 0 && "Add members"}
						{selectedIds.length === 1 && "Add 1 member"}
						{selectedIds.length > 1 && `Add ${selectedIds.length} members`}
					</Button>
				</div>
			</PopoverContent>
		</Popover>
	);
}
