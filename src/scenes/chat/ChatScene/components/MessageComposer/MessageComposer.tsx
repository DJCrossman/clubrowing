"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	IconArrowBackUp,
	IconAt,
	IconCheck,
	IconGif,
	IconLoader2,
	IconMoodSmile,
	IconPencil,
	IconPlus,
	IconSend,
	IconX,
} from "@tabler/icons-react";
import {
	type ComponentProps,
	type Ref,
	useEffect,
	useId,
	useImperativeHandle,
	useRef,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { MentionRange } from "@/lib/chat/mentions";
import type { Gif } from "@/lib/giphy";
import type { ChatMembers, ChatMessage } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";
import {
	type MessageComposerValues,
	messageComposerSchema,
} from "@/schemas/chat.schema";
import { getMessagePreviewText } from "../../utils/messageFormatting";
import { EmojiPicker } from "../EmojiPicker/EmojiPicker";
import { GifPicker } from "../GifPicker/GifPicker";
import { ComposerFileStrip } from "./ComposerFileStrip";
import { MentionList } from "./MentionList";
import { useMentionPicker } from "./useMentionPicker";

export type ComposerSubmission = {
	text?: string;
	gif?: { id: string; title: string };
	files: File[];
	alsoSendToChannel: boolean;
	mentions?: MentionRange[];
};

export type MessageComposerHandle = { addFiles: (added: File[]) => void };

interface MessageComposerProps {
	placeholder: string;
	alsoSendToLabel?: string;
	quotedMessage?: ChatMessage | null;
	editingMessage?: ChatMessage | null;
	videoUploadProgress?: number | null;
	mentionableMembers: ChatMembers;
	canUseGifs: boolean;
	areGifsPaused: boolean;
	gifSearch: string | null;
	gifs: Gif[] | undefined;
	isLoadingGifs: boolean;
	haveGifsFailed: boolean;
	ref?: Ref<MessageComposerHandle>;
	onCancelQuote?: () => void;
	onSubmit: (submission: ComposerSubmission) => Promise<unknown>;
	onCancelEdit?: () => void;
	onSaveEdit?: (
		message: ChatMessage,
		text: string,
		mentions: MentionRange[],
	) => Promise<unknown>;
	onEditLastMessage?: () => void;
	onMentioningChange: (isMentioning: boolean) => void;
	onGifSearchChange: (search: string | null) => void;
	onGifPicked: (gif: Gif) => void;
}

export function MessageComposer({
	placeholder,
	alsoSendToLabel,
	quotedMessage,
	editingMessage,
	videoUploadProgress = null,
	mentionableMembers,
	canUseGifs,
	areGifsPaused,
	gifSearch,
	gifs,
	isLoadingGifs,
	haveGifsFailed,
	ref,
	onCancelQuote,
	onSubmit,
	onCancelEdit,
	onSaveEdit,
	onEditLastMessage,
	onMentioningChange,
	onGifSearchChange,
	onGifPicked,
}: MessageComposerProps) {
	const alsoSendToId = useId();
	const isThread = !!alsoSendToLabel;
	const isMobile = useIsMobile();
	const rootRef = useRef<HTMLDivElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement | null>(null);
	const fileInputRef = useRef<HTMLInputElement | null>(null);
	const draftBeforeEdit = useRef<MessageComposerValues | null>(null);
	const form = useForm<MessageComposerValues>({
		resolver: zodResolver(messageComposerSchema),
		defaultValues: { text: "", alsoSendToChannel: false, files: [] },
	});
	const hasText = !!useWatch({ control: form.control, name: "text" })?.trim();
	const files = useWatch({ control: form.control, name: "files" });
	const canSend = hasText || files.length > 0;
	const isSending = form.formState.isSubmitting && files.length > 0;
	const { ref: registerTextRef, ...textField } = form.register("text");
	const mentions = useMentionPicker({
		members: mentionableMembers,
		form,
		textareaRef,
		onMentioningChange,
	});

	useEffect(() => {
		if (quotedMessage) {
			textareaRef.current?.focus();
		}
	}, [quotedMessage]);

	useEffect(() => {
		if (!editingMessage) return;
		draftBeforeEdit.current ??= form.getValues();
		const text = editingMessage.text ?? "";
		form.reset({ text, alsoSendToChannel: false, files: [] });
		mentions.startEditing(editingMessage);
		textareaRef.current?.focus();
		textareaRef.current?.setSelectionRange(text.length, text.length);
	}, [editingMessage, form, mentions.startEditing]);

	const finishEditing = () => {
		const draft = draftBeforeEdit.current ?? {
			text: "",
			alsoSendToChannel: false,
			files: [],
		};
		form.reset(draft);
		draftBeforeEdit.current = null;
		onMentioningChange(mentions.hasMentionAtCaret(draft.text));
		onCancelEdit?.();
	};

	const canAddFiles = !isThread && !editingMessage && !isSending;
	const addFiles = (added: File[]) => {
		if (!canAddFiles || !added.length) return;
		form.setValue("files", [...files, ...added], { shouldValidate: true });
	};

	useImperativeHandle(ref, () => ({ addFiles }));

	const submit = form.handleSubmit(async (values) => {
		if (!values.text && !values.files.length) return;
		if (editingMessage) {
			await onSaveEdit?.(
				editingMessage,
				values.text,
				mentions.locate(values.text),
			).then(finishEditing, () => undefined);
			return;
		}
		if (values.files.length) {
			await onSubmit({
				...values,
				mentions: mentions.locate(values.text),
			}).then(
				() => {
					form.reset({ text: "", alsoSendToChannel: false, files: [] });
					onMentioningChange(false);
				},
				() => undefined,
			);
			return;
		}
		form.reset({ text: "", alsoSendToChannel: false, files: [] });
		onMentioningChange(false);
		try {
			await onSubmit({ ...values, mentions: mentions.locate(values.text) });
		} catch {
			form.reset(values);
		}
	});

	return (
		<div ref={rootRef} className="relative">
			{mentions.isOpen && (
				<MentionList
					id={mentions.listId}
					people={mentions.suggestions}
					highlightedIndex={mentions.highlightedIndex}
					onHighlight={mentions.highlightAt}
					onPick={mentions.pick}
				/>
			)}
			{editingMessage && (
				<div className="flex items-center gap-2 rounded-t-[10px] border border-b-0 border-input bg-card px-2.5 py-1.5 text-[13px] text-muted-foreground max-md:py-0 max-md:pr-0 max-md:pl-3">
					<IconPencil className="size-3.5 shrink-0" />
					<p className="min-w-0 flex-1 truncate">
						<span className="font-medium text-foreground">Editing message</span>
						{" · Escape to cancel, Enter to save"}
					</p>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="text-muted-foreground md:size-6"
						aria-label="Cancel editing"
						onClick={finishEditing}
					>
						<IconX />
					</Button>
				</div>
			)}
			{quotedMessage && !editingMessage && (
				<div className="flex items-center gap-2 rounded-t-[10px] border border-b-0 border-input bg-card px-2.5 py-1.5 text-[13px] text-muted-foreground max-md:py-0 max-md:pr-0 max-md:pl-3">
					<IconArrowBackUp className="size-3.5 shrink-0" />
					<p className="min-w-0 flex-1 truncate">
						Replying to{" "}
						<span className="font-medium text-foreground">
							{quotedMessage.author.name}
						</span>{" "}
						— {getMessagePreviewText(quotedMessage)}
					</p>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="text-muted-foreground md:size-6"
						aria-label="Cancel reply"
						onClick={onCancelQuote}
					>
						<IconX />
					</Button>
				</div>
			)}
			<form
				onSubmit={submit}
				className={cn(
					"flex flex-col rounded-[10px] border border-input bg-white/[0.043] focus-within:border-ring",
					(quotedMessage || editingMessage) && "rounded-t-none",
					editingMessage && "border-ring",
				)}
			>
				{files.length > 0 && (
					<ComposerFileStrip
						files={files}
						disabled={isSending}
						onRemove={(index) =>
							form.setValue(
								"files",
								files.filter((_, fileIndex) => fileIndex !== index),
								{ shouldValidate: true },
							)
						}
					/>
				)}
				{files.length > 0 && videoUploadProgress !== null && (
					<div
						role="progressbar"
						aria-label="Uploading video"
						aria-valuemin={0}
						aria-valuemax={100}
						aria-valuenow={Math.round(videoUploadProgress * 100)}
						className="mx-3 mt-2 h-1 overflow-hidden rounded-full bg-white/10"
					>
						<div
							className="h-full bg-primary transition-[width]"
							style={{ width: `${videoUploadProgress * 100}%` }}
						/>
					</div>
				)}
				<Textarea
					{...textField}
					ref={(element) => {
						registerTextRef(element);
						textareaRef.current = element;
					}}
					rows={1}
					readOnly={isSending}
					placeholder={placeholder}
					aria-label={editingMessage ? "Edit message" : placeholder}
					aria-autocomplete="list"
					aria-controls={mentions.isOpen ? mentions.listId : undefined}
					aria-activedescendant={
						mentions.isOpen ? mentions.activeOptionId : undefined
					}
					onSelect={mentions.onSelect}
					onBlur={(event) => {
						textField.onBlur(event);
						mentions.onBlur();
					}}
					onPaste={(event) => {
						const pasted = [...event.clipboardData.files];
						if (!canAddFiles || !pasted.length) return;
						if (
							event.clipboardData.types.includes("text/html") &&
							event.clipboardData.getData("text/plain")
						) {
							return;
						}
						event.preventDefault();
						addFiles(pasted);
					}}
					onKeyDown={(event) => {
						if (mentions.onKeyDown(event)) return;
						if (event.key === "Escape" && editingMessage) {
							finishEditing();
							return;
						}
						if (
							event.key === "ArrowUp" &&
							!editingMessage &&
							!event.currentTarget.value &&
							onEditLastMessage
						) {
							event.preventDefault();
							onEditLastMessage();
							return;
						}
						if (event.key === "Escape" && quotedMessage) {
							onCancelQuote?.();
							return;
						}
						if (
							event.key === "Enter" &&
							!event.shiftKey &&
							!event.nativeEvent.isComposing
						) {
							event.preventDefault();
							if (!isSending) void submit();
						}
					}}
					className={cn(
						"max-h-48 resize-none rounded-none border-0 bg-transparent text-base shadow-none focus-visible:ring-0 md:text-sm dark:bg-transparent",
						isThread ? "min-h-[42px] px-3 py-2.5" : "min-h-11 px-3.5 py-3",
					)}
				/>
				<div
					className={cn(
						"flex items-center gap-0.5 px-1.5 pb-1.5",
						isThread ? "pt-0.5" : "pt-1",
					)}
				>
					{!isThread && !editingMessage && (
						<>
							<ComposerButton
								label="Add files"
								disabled={isSending}
								onClick={() => fileInputRef.current?.click()}
							>
								<IconPlus />
							</ComposerButton>
							<input
								ref={fileInputRef}
								type="file"
								multiple
								hidden
								aria-label="Choose files"
								onChange={(event) => {
									const chosen = [...(event.target.files ?? [])];
									event.target.value = "";
									addFiles(chosen);
								}}
							/>
						</>
					)}
					{!editingMessage && canUseGifs && (
						<GifPicker
							anchor={isMobile ? rootRef : undefined}
							search={gifSearch}
							gifs={gifs}
							isLoading={isLoadingGifs}
							hasFailed={haveGifsFailed}
							onSearchChange={onGifSearchChange}
							onSelect={(gif) => {
								onGifPicked(gif);
								onSubmit({
									gif: { id: gif.id, title: gif.title || "GIF" },
									files: [],
									alsoSendToChannel: form.getValues("alsoSendToChannel"),
								})
									.then(() => form.setValue("alsoSendToChannel", false))
									.catch(() => undefined);
							}}
						>
							<ComposerButton
								label={
									areGifsPaused
										? "GIFs are taking a break. Try again later."
										: "Add a GIF"
								}
								className="[&_svg]:size-6 md:[&_svg]:size-5"
								disabled={isSending || areGifsPaused}
							>
								<IconGif />
							</ComposerButton>
						</GifPicker>
					)}
					<EmojiPicker
						anchor={isMobile ? rootRef : undefined}
						align="start"
						restoreFocus={false}
						onSelect={(emoji) => {
							const element = textareaRef.current;
							const value = form.getValues("text");
							const start = element?.selectionStart ?? value.length;
							const end = element?.selectionEnd ?? value.length;
							form.setValue(
								"text",
								`${value.slice(0, start)}${emoji}${value.slice(end)}`,
								{ shouldDirty: true },
							);
							requestAnimationFrame(() => {
								element?.focus();
								element?.setSelectionRange(
									start + emoji.length,
									start + emoji.length,
								);
							});
						}}
					>
						<ComposerButton label="Add emoji" disabled={isSending}>
							<IconMoodSmile />
						</ComposerButton>
					</EmojiPicker>
					{!isThread && !editingMessage && (
						<ComposerButton
							label="Mention someone"
							disabled={isSending}
							onClick={mentions.startMention}
						>
							<IconAt />
						</ComposerButton>
					)}
					{alsoSendToLabel && !editingMessage && (
						<Controller
							control={form.control}
							name="alsoSendToChannel"
							render={({ field }) => (
								<div className="ml-1 flex min-w-0 items-center gap-1.5 max-md:min-h-10 max-md:gap-2">
									<Checkbox
										id={alsoSendToId}
										checked={field.value}
										onCheckedChange={(checked) =>
											field.onChange(checked === true)
										}
									/>
									<Label
										htmlFor={alsoSendToId}
										className="truncate text-[13px] font-normal text-muted-foreground md:text-xs"
									>
										{alsoSendToLabel}
									</Label>
								</div>
							)}
						/>
					)}
					<Button
						type="submit"
						size="icon"
						className={cn(
							"ml-auto rounded-md disabled:opacity-100 md:h-[30px] md:w-8",
							canSend
								? "bg-primary text-primary-foreground hover:bg-primary/90"
								: "bg-muted text-muted-foreground",
						)}
						disabled={!canSend || isSending}
						aria-busy={isSending}
						aria-label={editingMessage ? "Save edit" : "Send message"}
						title={editingMessage ? "Save" : "Send"}
					>
						{editingMessage && <IconCheck />}
						{!editingMessage && isSending && (
							<IconLoader2 aria-hidden className="animate-spin" />
						)}
						{!editingMessage && !isSending && <IconSend />}
					</Button>
				</div>
				{form.formState.errors.text && (
					<p className="px-3 pb-2 text-xs text-destructive">
						{form.formState.errors.text.message}
					</p>
				)}
				{form.formState.errors.files && (
					<p className="px-3 pb-2 text-xs text-destructive">
						{form.formState.errors.files.message}
					</p>
				)}
			</form>
		</div>
	);
}

function ComposerButton({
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
				"rounded-md text-muted-foreground md:size-[30px] [&_svg]:size-5 md:[&_svg]:size-[17px]",
				className,
			)}
			{...props}
		/>
	);
}
