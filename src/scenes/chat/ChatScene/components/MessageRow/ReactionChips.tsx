"use client";

import { IconMoodPlus } from "@tabler/icons-react";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChatMessage } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { formatReactors } from "../../utils/messageFormatting";
import { EmojiPicker } from "../EmojiPicker/EmojiPicker";

interface ReactionChipsProps {
	reactions: ChatMessage["reactions"];
	onToggle: (emoji: string) => void;
}

export function ReactionChips({ reactions, onToggle }: ReactionChipsProps) {
	return (
		<div className="flex flex-wrap items-center gap-1.5 md:gap-1">
			{reactions.map((reaction) => (
				<Tooltip key={reaction.emoji}>
					<TooltipTrigger
						render={
							<button
								type="button"
								aria-pressed={reaction.reactedByMe}
								aria-label={`${reaction.emoji} ${reaction.count}`}
								onClick={() => onToggle(reaction.emoji)}
								className={cn(
									"inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[13px] font-medium transition-colors md:h-6 md:px-2 md:text-xs",
									reaction.reactedByMe
										? "border-faint-foreground bg-secondary text-secondary-foreground"
										: "bg-card hover:bg-muted",
								)}
							/>
						}
					>
						<span className="text-[15px] md:text-sm">{reaction.emoji}</span>
						<span className="tabular-nums">{reaction.count}</span>
					</TooltipTrigger>
					<TooltipContent>
						{formatReactors(reaction.names)} reacted with {reaction.emoji}
					</TooltipContent>
				</Tooltip>
			))}
			<EmojiPicker onSelect={onToggle} align="start">
				<button
					type="button"
					aria-label="Add reaction"
					title="Add reaction"
					className="inline-flex h-8 w-10 items-center justify-center rounded-full border border-input text-muted-foreground hover:bg-muted hover:text-foreground md:h-6 md:w-[30px] md:border-border"
				>
					<IconMoodPlus className="size-4 md:size-3.5" />
				</button>
			</EmojiPicker>
		</div>
	);
}
