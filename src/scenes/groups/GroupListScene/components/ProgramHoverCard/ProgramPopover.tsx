"use client";

import type React from "react";
import { useDrawerContentContainer } from "@/components/ui/drawer";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import type { Programs } from "@/lib/trpc/types";
import { ProgramDetails } from "./ProgramDetails";

export function ProgramPopover({
	program,
	children,
}: {
	program: Programs[number];
	children: React.ReactElement;
}) {
	const container = useDrawerContentContainer();

	return (
		<Popover>
			<PopoverTrigger render={children} />
			<PopoverContent
				container={container ?? undefined}
				side="bottom"
				align="start"
				aria-label={program.name}
				className="w-72 space-y-3"
			>
				<ProgramDetails program={program} />
			</PopoverContent>
		</Popover>
	);
}
