"use client";

import { IconUserMinus } from "@tabler/icons-react";
import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GroupMember } from "@/lib/trpc/types";

interface GroupMemberListProps {
	members: GroupMember[];
	groupName: string;
	canRemove: boolean;
	onRemove: (athleteId: string) => Promise<void>;
}

export function GroupMemberList({
	members,
	groupName,
	canRemove,
	onRemove,
}: GroupMemberListProps) {
	const [confirmingId, setConfirmingId] = useState<string | null>(null);
	const [isRemoving, setIsRemoving] = useState(false);

	if (!members.length) {
		return (
			<p className="text-muted-foreground py-6 text-center text-sm">
				No members yet.
			</p>
		);
	}

	return (
		<ul className="divide-y">
			{[...members]
				.sort((a, b) => Number(a.isAddedByHand) - Number(b.isAddedByHand))
				.map((member) => (
					<li key={member.id} className="py-2">
						<div className="flex items-center gap-3">
							<Avatar className="size-8">
								<AvatarFallback className="text-xs font-semibold">
									{member.initials}
								</AvatarFallback>
							</Avatar>
							<div className="min-w-0 flex-1">
								<p className="truncate text-sm font-medium">{member.name}</p>
								{member.isAddedByHand && (
									<p className="text-muted-foreground truncate text-xs">
										Added by hand
									</p>
								)}
								{!member.isAddedByHand && member.program && (
									<p className="text-muted-foreground truncate text-xs">
										{member.program}
									</p>
								)}
							</div>
							{member.isAddedByHand && <Badge variant="outline">Manual</Badge>}
							{canRemove && member.isAddedByHand && (
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={`Remove ${member.name} from ${groupName}`}
									onClick={() => setConfirmingId(member.id)}
								>
									<IconUserMinus />
								</Button>
							)}
						</div>
						{confirmingId === member.id && (
							<div className="mt-2 space-y-2 rounded-md border p-3">
								<p className="text-sm">
									Remove from {groupName}? They keep their chat history but lose
									the group chat and its notifications.
								</p>
								<div className="flex justify-end gap-2">
									<Button
										type="button"
										variant="outline"
										onClick={() => setConfirmingId(null)}
									>
										Cancel
									</Button>
									<Button
										type="button"
										variant="destructive"
										disabled={isRemoving}
										onClick={async () => {
											setIsRemoving(true);
											try {
												await onRemove(member.id);
												setConfirmingId(null);
											} finally {
												setIsRemoving(false);
											}
										}}
									>
										Remove
									</Button>
								</div>
							</div>
						)}
					</li>
				))}
		</ul>
	);
}
