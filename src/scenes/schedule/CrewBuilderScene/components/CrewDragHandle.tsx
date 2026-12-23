"use client";

import { useDraggable } from "@dnd-kit/core";
import { IconGripVertical } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface CrewDragHandleProps {
	athleteId: string;
	name: string;
	className?: string;
}

// The grip a rower is dragged by; the rest of the row stays tappable.
export const CrewDragHandle = ({
	athleteId,
	name,
	className,
}: CrewDragHandleProps) => {
	const { attributes, listeners, setActivatorNodeRef, setNodeRef } =
		useDraggable({ id: athleteId });

	return (
		<button
			ref={(node) => {
				setNodeRef(node);
				setActivatorNodeRef(node);
			}}
			type="button"
			{...attributes}
			{...listeners}
			aria-label={`Move ${name}`}
			className={cn(
				"flex h-11 w-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:cursor-grabbing md:h-9 md:w-6 md:text-faint-foreground",
				className,
			)}
		>
			<IconGripVertical className="size-5 md:size-3.5" />
		</button>
	);
};
