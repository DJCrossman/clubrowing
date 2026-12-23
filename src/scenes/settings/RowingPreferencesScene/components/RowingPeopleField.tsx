"use client";

import { IconPlus, IconX } from "@tabler/icons-react";
import { useId, useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { MAX_ROWING_PREFERENCE_PEOPLE } from "@/schemas";

export interface RowingPerson {
	athleteId: string;
	name: string;
	initials: string;
}

interface RowingPeopleFieldProps {
	label: string;
	hint: string;
	athleteIds: string[];
	people: RowingPerson[];
	/** People already on the other list, who can't be picked here. */
	unavailableIds: string[];
	onChange: (athleteIds: string[]) => void;
}

export const RowingPeopleField = ({
	label,
	hint,
	athleteIds,
	people,
	unavailableIds,
	onChange,
}: RowingPeopleFieldProps) => {
	const labelId = useId();
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div className="flex flex-col gap-2">
			<span id={labelId} className="text-sm font-medium">
				{label}
			</span>
			<ul aria-labelledby={labelId} className="flex flex-wrap gap-2">
				{athleteIds.map((athleteId) => {
					const person = people.find(
						(candidate) => candidate.athleteId === athleteId,
					);
					return (
						<li
							key={athleteId}
							className="flex h-9 items-center gap-2 rounded-full border bg-card pr-1 pl-1"
						>
							<Avatar className="size-7">
								<AvatarFallback className="bg-input text-[11px] font-bold">
									{person?.initials}
								</AvatarFallback>
							</Avatar>
							<span className="text-sm">{person?.name ?? "Member"}</span>
							<button
								type="button"
								aria-label={`Remove ${person?.name ?? "member"}`}
								onClick={() =>
									onChange(athleteIds.filter((id) => id !== athleteId))
								}
								className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-input hover:text-foreground"
							>
								<IconX className="size-3.5" />
							</button>
						</li>
					);
				})}
				{athleteIds.length < MAX_ROWING_PREFERENCE_PEOPLE && (
					<li>
						<Popover open={isOpen} onOpenChange={setIsOpen}>
							<PopoverTrigger
								render={
									<Button
										type="button"
										variant="outline"
										size="sm"
										className="rounded-full"
										aria-label={`Add someone to ${label}`}
									/>
								}
							>
								<IconPlus />
								Add
							</PopoverTrigger>
							<PopoverContent
								aria-label={label}
								align="start"
								className="w-64 p-0"
							>
								<Command>
									<CommandInput placeholder="Search members" />
									<CommandList>
										<CommandEmpty>No members found.</CommandEmpty>
										<CommandGroup>
											{people
												.filter(
													({ athleteId }) =>
														!athleteIds.includes(athleteId) &&
														!unavailableIds.includes(athleteId),
												)
												.map((person) => (
													<CommandItem
														key={person.athleteId}
														value={`${person.name} ${person.athleteId}`}
														onSelect={() => {
															onChange([...athleteIds, person.athleteId]);
															setIsOpen(false);
														}}
													>
														{person.name}
													</CommandItem>
												))}
										</CommandGroup>
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</li>
				)}
			</ul>
			<p className="text-[13px] leading-[18px] text-muted-foreground">{hint}</p>
		</div>
	);
};
