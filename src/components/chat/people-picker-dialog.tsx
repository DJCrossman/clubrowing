"use client";

import { IconCheck, IconX } from "@tabler/icons-react";
import { Command as CommandPrimitive } from "cmdk";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import type { ChatMembers } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { InitialsAvatar } from "./initials-avatar";

interface PeoplePickerDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	members: ChatMembers;
	isLoadingMembers: boolean;
	maxSelectable: number;
	excludeUserIds?: string[];
	confirmLabel: (count: number) => string;
	onConfirm: (userIds: string[]) => Promise<unknown>;
	children?: ReactNode;
}

export function PeoplePickerDialog({
	open,
	onOpenChange,
	title,
	description,
	...props
}: PeoplePickerDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="flex flex-col gap-0 overflow-hidden p-0 max-sm:h-[calc(100svh-2.5rem)] max-sm:overflow-hidden">
				<DialogHeader className="gap-0.5 py-3 pr-14 pl-5 text-left max-sm:min-h-16 max-sm:justify-center sm:pt-4 sm:pl-6">
					<DialogTitle className="text-xl leading-tight font-bold sm:text-lg">
						{title}
					</DialogTitle>
					<DialogDescription className="text-[13px] max-sm:sr-only">
						{description}
					</DialogDescription>
				</DialogHeader>
				<Command label="Add people" className="min-h-0 flex-1 bg-transparent">
					{open && (
						<PeoplePicker {...props} onCancel={() => onOpenChange(false)} />
					)}
				</Command>
			</DialogContent>
		</Dialog>
	);
}

function PeoplePicker({
	members,
	isLoadingMembers,
	maxSelectable,
	excludeUserIds = [],
	confirmLabel,
	children,
	onConfirm,
	onCancel,
}: Omit<
	PeoplePickerDialogProps,
	"open" | "onOpenChange" | "title" | "description"
> & { onCancel: () => void }) {
	const [selected, setSelected] = useState<ChatMembers>([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const people = members.filter(
		(person) => !excludeUserIds.includes(person.id),
	);
	const isFull = selected.length >= maxSelectable;

	return (
		<>
			<div className="flex flex-col gap-2.5 border-b px-4 pb-3 sm:px-6">
				<div className="flex h-12 items-center gap-2 rounded-xl bg-muted px-3 sm:h-10 sm:rounded-lg">
					<span className="text-[15px] font-semibold text-subtle-foreground sm:text-sm">
						To:
					</span>
					<CommandPrimitive.Input
						placeholder="Add people"
						className="h-full min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-faint-foreground sm:text-sm"
					/>
				</div>
				{selected.length > 0 && (
					<div className="flex flex-wrap gap-1.5">
						{selected.map((person) => (
							<button
								key={person.id}
								type="button"
								aria-label={`Remove ${person.name}`}
								onClick={() =>
									setSelected((current) =>
										current.filter((item) => item.id !== person.id),
									)
								}
								className="flex min-h-9 items-center gap-1.5 rounded-full bg-accent pr-2.5 pl-3.5 text-sm font-medium text-foreground hover:bg-accent/80 sm:min-h-0 sm:py-1 sm:pr-2 sm:pl-3 sm:text-[13px]"
							>
								{person.name}
								<IconX className="size-3.5" />
							</button>
						))}
					</div>
				)}
			</div>
			<CommandList className="max-sm:max-h-none max-sm:flex-1">
				<CommandEmpty>
					{isLoadingMembers ? "Loading members…" : "No members found."}
				</CommandEmpty>
				<CommandGroup heading="Members" className="px-2 py-1">
					{people.map((person) => {
						const isSelected = selected.some((item) => item.id === person.id);
						return (
							<CommandItem
								key={person.id}
								value={`${person.name} ${person.id}`}
								disabled={!isSelected && isFull}
								className="min-h-14 gap-3 rounded-lg px-3 py-2 text-base data-[selected=true]:bg-input sm:min-h-12 sm:px-4 sm:py-1.5 sm:text-sm"
								onSelect={() =>
									setSelected((current) =>
										isSelected
											? current.filter((item) => item.id !== person.id)
											: [...current, person],
									)
								}
							>
								<InitialsAvatar
									initials={person.initials}
									size="sm"
									className="rounded-full"
								/>
								<span className="flex-1">{person.name}</span>
								<span
									className={cn(
										"flex size-7 shrink-0 items-center justify-center rounded-full border",
										isSelected
											? "border-primary bg-primary text-primary-foreground"
											: "border-muted-foreground/40 text-muted-foreground/60",
									)}
								>
									<IconCheck className="size-4 text-current" />
								</span>
							</CommandItem>
						);
					})}
				</CommandGroup>
			</CommandList>
			{children}
			<div className="flex items-center gap-2.5 border-t px-6 py-3 max-sm:flex-col-reverse max-sm:items-stretch max-sm:gap-2 max-sm:px-4 max-sm:pb-1">
				<span className="flex-1 text-xs text-muted-foreground max-sm:text-center">
					{isFull
						? `That's the most you can add (${maxSelectable})`
						: `${selected.length} selected`}
				</span>
				<Button variant="outline" className="max-sm:hidden" onClick={onCancel}>
					Cancel
				</Button>
				<Button
					disabled={selected.length === 0 || isSubmitting}
					onClick={() => {
						setIsSubmitting(true);
						onConfirm(selected.map((person) => person.id))
							.catch(() => undefined)
							.finally(() => setIsSubmitting(false));
					}}
				>
					{confirmLabel(selected.length)}
				</Button>
			</div>
		</>
	);
}
