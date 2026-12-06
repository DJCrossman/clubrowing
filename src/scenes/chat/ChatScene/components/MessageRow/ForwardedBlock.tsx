import { IconShare3 } from "@tabler/icons-react";
import { InitialsAvatar } from "@/components/chat/initials-avatar";
import { getAttachmentsPreview } from "@/lib/chat/attachments";
import type { Gif } from "@/lib/giphy";
import type { ChatMessage } from "@/lib/trpc/types";
import { GifTile } from "../GifPicker/GifTile";
import { MessageGif } from "../GifPicker/MessageGif";

type ForwardedMessage = NonNullable<ChatMessage["forwarded"]>;

export function ForwardedBlock({
	forwarded,
	messageGifs,
}: {
	forwarded: ForwardedMessage;
	messageGifs: ReadonlyMap<string, Gif | null>;
}) {
	return (
		<div className="flex max-w-[520px] flex-col gap-1.5 rounded-[10px] border border-input bg-white/[0.03] px-3 py-2.5">
			<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
				<IconShare3 className="size-3.5" />
				Forwarded from
				<span className="font-medium text-foreground">
					{forwarded.channelName}
				</span>
			</p>
			<div className="flex items-center gap-2">
				<InitialsAvatar
					initials={forwarded.author.initials}
					name={forwarded.author.name}
					size="xs"
				/>
				<span className="text-[13px] font-semibold">
					{forwarded.author.name}
				</span>
			</div>
			{forwarded.deleted ? (
				<p className="text-[15px] text-muted-foreground italic md:text-sm">
					Original message was deleted.
				</p>
			) : (
				<>
					{forwarded.text && (
						<p className="text-[15px] leading-normal break-words whitespace-pre-wrap md:text-sm">
							{forwarded.text}
						</p>
					)}
					{forwarded.gif && forwarded.gifId && (
						<MessageGif
							gif={messageGifs.get(forwarded.gifId)}
							title={forwarded.gif}
							variant="compact"
						/>
					)}
					{forwarded.gif && !forwarded.gifId && (
						<GifTile label={forwarded.gif} variant="compact" />
					)}
					{getAttachmentsPreview(forwarded) && (
						<p className="text-sm text-muted-foreground">
							{getAttachmentsPreview(forwarded)}
						</p>
					)}
				</>
			)}
		</div>
	);
}
