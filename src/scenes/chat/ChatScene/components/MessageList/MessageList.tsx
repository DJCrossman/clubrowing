"use client";

import { Fragment, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { Gif } from "@/lib/giphy";
import type { ChatMessage } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { useScrollToOwnMessage } from "../../hooks/useScrollToOwnMessage";
import { groupMessagesByDay } from "../../utils/messageFormatting";
import {
	bindMessageHandlers,
	type MessageHandlers,
} from "../MessageRow/bindMessageHandlers";
import { MessageRow } from "../MessageRow/MessageRow";
import { MessageListSkeleton } from "./MessageListSkeleton";

interface MessageListProps extends MessageHandlers {
	messages: ChatMessage[];
	isLoading: boolean;
	hasOlder: boolean;
	isLoadingOlder: boolean;
	emptyState: ReactNode;
	highlightedMessageId?: string | null;
	editingMessageId?: string;
	firstUnreadMessageId?: string;
	videosPausedUntil: string | null;
	messageGifs: ReadonlyMap<string, Gif | null>;
	isKeyboardOpen: boolean;
	onLoadOlder: () => void;
	onVideoError: () => void;
	onOpenFile: (file: ChatMessage["files"][number]) => void;
}

export function MessageList({
	messages,
	isLoading,
	hasOlder,
	isLoadingOlder,
	emptyState,
	highlightedMessageId,
	editingMessageId,
	firstUnreadMessageId,
	videosPausedUntil,
	messageGifs,
	isKeyboardOpen,
	onLoadOlder,
	onVideoError,
	onOpenFile,
	...handlers
}: MessageListProps) {
	const bottomRef = useScrollToOwnMessage(messages);
	if (isLoading) {
		return <MessageListSkeleton />;
	}
	if (messages.length === 0) {
		return emptyState;
	}
	return (
		<div
			className={cn(
				"flex min-h-0 flex-1 flex-col-reverse overflow-y-auto",
				isKeyboardOpen && "[overflow-anchor:none]",
			)}
		>
			<div className="mb-auto flex flex-col pt-4 pb-2">
				{hasOlder && (
					<div className="flex justify-center py-2">
						<Button
							variant="ghost"
							size="sm"
							className="max-md:h-control"
							onClick={onLoadOlder}
							disabled={isLoadingOlder}
						>
							{isLoadingOlder ? "Loading…" : "Load older messages"}
						</Button>
					</div>
				)}
				{groupMessagesByDay(messages).map((day) => (
					<section key={day.key} aria-label={day.label}>
						<div className="flex items-center gap-3 px-4 py-2 text-xs font-medium text-muted-foreground lg:px-6">
							<span className="h-px flex-1 bg-border" />
							{day.label}
							<span className="h-px flex-1 bg-border" />
						</div>
						{day.messages.map((message) => (
							<Fragment key={message.id}>
								{message.id === firstUnreadMessageId && (
									<div className="flex items-center gap-2 px-4 py-1 text-xs font-semibold text-destructive lg:px-6">
										<span className="h-px flex-1 bg-destructive" />
										New
									</div>
								)}
								<MessageRow
									message={message}
									isHighlighted={
										message.id === highlightedMessageId ||
										message.id === editingMessageId
									}
									videosPausedUntil={videosPausedUntil}
									messageGifs={messageGifs}
									onVideoError={onVideoError}
									onOpenFile={onOpenFile}
									{...bindMessageHandlers(handlers, message)}
								/>
							</Fragment>
						))}
					</section>
				))}
				<div ref={bottomRef} />
			</div>
		</div>
	);
}
