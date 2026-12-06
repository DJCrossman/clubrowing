"use client";

import { InitialsAvatar } from "@/components/chat/initials-avatar";
import type { Gif } from "@/lib/giphy";
import type { ChatMessage } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import { formatMessageTime } from "../../utils/messageFormatting";
import { GifTile } from "../GifPicker/GifTile";
import { MessageGif } from "../GifPicker/MessageGif";
import { MessageFiles } from "../MessageFiles/MessageFiles";
import { MessagePhotos } from "../MessagePhotos/MessagePhotos";
import { MessageVideos } from "../MessageVideos/MessageVideos";
import { ForwardedBlock } from "./ForwardedBlock";
import { LinkPreviewCard } from "./LinkPreviewCard";
import { type MessageActionHandlers, MessageActions } from "./MessageActions";
import { MessageText } from "./MessageText";
import { QuoteBlock } from "./QuoteBlock";
import { ReactionChips } from "./ReactionChips";
import { ThreadSummary } from "./ThreadSummary";

interface MessageRowProps extends MessageActionHandlers {
	message: ChatMessage;
	showThreadSummary?: boolean;
	compact?: boolean;
	isHighlighted?: boolean;
	videosPausedUntil?: string | null;
	messageGifs: ReadonlyMap<string, Gif | null>;
	onVideoError: () => void;
	onOpenFile: (file: ChatMessage["files"][number]) => void;
}

export function MessageRow({
	message,
	showThreadSummary = true,
	compact = false,
	isHighlighted = false,
	videosPausedUntil = null,
	messageGifs,
	onVideoError,
	onOpenFile,
	...handlers
}: MessageRowProps) {
	const { author } = message;
	return (
		<article
			tabIndex={-1}
			data-compact={compact}
			aria-label={`${author.name}, ${formatMessageTime(message.createdAt)}`}
			className={cn(
				"group relative flex py-2 outline-none focus-within:bg-muted/20 hover:bg-muted/20",
				compact ? "gap-2.5 px-4" : "gap-3 px-4 lg:px-6",
				isHighlighted && "bg-muted/40",
			)}
		>
			<InitialsAvatar
				initials={author.initials}
				name={author.name}
				size={compact ? "sm" : "md"}
			/>
			<div className="flex min-w-0 flex-1 flex-col gap-1">
				<div className="flex flex-wrap items-baseline gap-x-2">
					<span className="text-[15px] font-semibold md:text-sm">
						{author.name}
					</span>
					<time
						dateTime={message.createdAt}
						className="text-xs text-muted-foreground"
					>
						{formatMessageTime(message.createdAt)}
					</time>
				</div>
				{message.quoted && <QuoteBlock quoted={message.quoted} />}
				{message.deleted ? (
					<p className="text-[15px] text-muted-foreground italic md:text-sm">
						This message was deleted.
					</p>
				) : (
					message.text && (
						<p className="max-w-[720px] text-[15px] leading-normal break-words whitespace-pre-wrap md:text-sm">
							<MessageText text={message.text} mentions={message.mentions} />
							{message.editedAt && (
								<span
									title={`Edited ${formatMessageTime(message.editedAt)}`}
									className="ml-1 text-xs text-muted-foreground"
								>
									(edited)
								</span>
							)}
						</p>
					)
				)}
				{message.previews.map((preview) => (
					<LinkPreviewCard
						key={`${preview.kind}:${preview.id}`}
						preview={preview}
					/>
				))}
				{message.forwarded && (
					<ForwardedBlock
						forwarded={message.forwarded}
						messageGifs={messageGifs}
					/>
				)}
				{message.gif && message.gifId && (
					<MessageGif
						gif={messageGifs.get(message.gifId)}
						title={message.gif}
						variant={compact ? "compact" : "message"}
					/>
				)}
				{message.gif && !message.gifId && (
					<GifTile
						label={message.gif}
						variant={compact ? "compact" : "message"}
					/>
				)}
				{message.photos.length > 0 && (
					<MessagePhotos
						photos={message.photos}
						authorName={author.name}
						compact={compact}
					/>
				)}
				{message.videos.length > 0 && (
					<MessageVideos
						videos={message.videos}
						pausedUntil={videosPausedUntil}
						onPlaybackError={onVideoError}
					/>
				)}
				{message.files.length > 0 && (
					<MessageFiles files={message.files} onOpen={onOpenFile} />
				)}
				{message.reactions.length > 0 && (
					<ReactionChips
						reactions={message.reactions}
						onToggle={handlers.onToggleReaction}
					/>
				)}
				{showThreadSummary &&
					message.replyCount > 0 &&
					handlers.onOpenThread && (
						<ThreadSummary message={message} onOpen={handlers.onOpenThread} />
					)}
			</div>
			{!message.deleted && <MessageActions message={message} {...handlers} />}
		</article>
	);
}
