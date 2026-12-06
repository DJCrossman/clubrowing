"use client";

import {
	IconCopy,
	IconDotsVertical,
	IconMail,
	IconMessageReply,
	IconMoodPlus,
	IconPencil,
	IconQuote,
	IconShare3,
	IconTrash,
} from "@tabler/icons-react";
import { type ComponentProps, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDrawerContentContainer } from "@/components/ui/drawer";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ChatMessage } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { EmojiPicker } from "../EmojiPicker/EmojiPicker";

const QUICK_REACTIONS = ["✅", "👀", "🙌"];

export interface MessageActionHandlers {
	onToggleReaction: (emoji: string) => void;
	onOpenThread?: () => void;
	onQuote?: () => void;
	onMarkUnread?: () => void;
	onForward: () => void;
	onDelete: () => void;
	onEdit?: () => void;
}

interface MessageActionsProps extends MessageActionHandlers {
	message: ChatMessage;
}

export function MessageActions({
	message,
	onToggleReaction,
	onOpenThread,
	onQuote,
	onMarkUnread,
	onForward,
	onDelete,
	onEdit,
}: MessageActionsProps) {
	const [isPickerOpen, setIsPickerOpen] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const restoreFocus = useRef(true);
	const container = useDrawerContentContainer();
	const hasMenuItems =
		!!onQuote || !!onMarkUnread || !!message.text || message.canDelete;

	const selectWithoutRestoringFocus = (action: () => void) => () => {
		restoreFocus.current = false;
		action();
	};

	return (
		<div
			data-open={isPickerOpen || isMenuOpen}
			className="pointer-events-none absolute -top-[18px] right-4 z-10 flex items-center gap-0.5 rounded-lg border border-input bg-card p-[3px] opacity-0 shadow-sm transition-opacity group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 data-[open=true]:pointer-events-auto data-[open=true]:opacity-100 md:-top-3.5 lg:right-6 lg:group-data-[compact=true]:right-4"
		>
			{QUICK_REACTIONS.map((emoji) => (
				<ActionButton
					key={emoji}
					label={`React with ${emoji}`}
					onClick={() => onToggleReaction(emoji)}
					className="text-[17px] md:text-base"
				>
					{emoji}
				</ActionButton>
			))}
			<span className="mx-0.5 h-5 w-px bg-input md:h-[18px]" />
			<EmojiPicker onSelect={onToggleReaction} onOpenChange={setIsPickerOpen}>
				<ActionButton label="Add reaction">
					<IconMoodPlus />
				</ActionButton>
			</EmojiPicker>
			{onOpenThread && (
				<ActionButton label="Reply in thread" onClick={onOpenThread}>
					<IconMessageReply />
				</ActionButton>
			)}
			<ActionButton label="Forward" onClick={onForward}>
				<IconShare3 />
			</ActionButton>
			{hasMenuItems && (
				<DropdownMenu modal={false} onOpenChange={setIsMenuOpen}>
					<DropdownMenuTrigger render={<ActionButton label="More actions" />}>
						<IconDotsVertical />
					</DropdownMenuTrigger>
					<DropdownMenuContent
						align="end"
						container={container ?? undefined}
						finalFocus={() => {
							const shouldRestoreFocus = restoreFocus.current;
							restoreFocus.current = true;
							return shouldRestoreFocus;
						}}
					>
						{onQuote && (
							<DropdownMenuItem onClick={selectWithoutRestoringFocus(onQuote)}>
								<IconQuote />
								Quote
							</DropdownMenuItem>
						)}
						{message.text && (
							<DropdownMenuItem
								onClick={async () => {
									await navigator.clipboard.writeText(message.text ?? "");
									toast.success("Copied to clipboard");
								}}
							>
								<IconCopy />
								Copy text
							</DropdownMenuItem>
						)}
						{onMarkUnread && (
							<DropdownMenuItem onClick={onMarkUnread}>
								<IconMail />
								Mark unread
							</DropdownMenuItem>
						)}
						{message.canEdit && onEdit && (
							<DropdownMenuItem onClick={selectWithoutRestoringFocus(onEdit)}>
								<IconPencil />
								Edit message
							</DropdownMenuItem>
						)}
						{message.canDelete && (
							<>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									variant="destructive"
									onClick={selectWithoutRestoringFocus(onDelete)}
								>
									<IconTrash />
									Delete message
								</DropdownMenuItem>
							</>
						)}
					</DropdownMenuContent>
				</DropdownMenu>
			)}
		</div>
	);
}

function ActionButton({
	label,
	className,
	...props
}: ComponentProps<typeof Button> & { label: string }) {
	return (
		<Button
			type="button"
			variant="ghost"
			size="icon"
			aria-label={label}
			title={label}
			className={cn(
				"h-10 w-10 rounded-md md:h-7 md:w-[30px] [&_svg]:size-5 md:[&_svg]:size-[17px]",
				className,
			)}
			{...props}
		/>
	);
}
