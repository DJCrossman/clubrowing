"use client";

import type React from "react";
import { useDrawerContentContainer } from "@/components/ui/drawer";
import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
} from "@/components/ui/hover-card";
import type { Programs } from "@/lib/trpc/types";
import { ProgramDetails } from "./ProgramDetails";

export function ProgramHoverCard({
	program,
	children,
}: {
	program: Programs[number];
	children: React.ReactElement;
}) {
	const container = useDrawerContentContainer();

	return (
		<HoverCard>
			<HoverCardTrigger delay={300} closeDelay={100} render={children} />
			<HoverCardContent
				container={container ?? undefined}
				side="bottom"
				align="start"
				className="w-72 space-y-3"
			>
				<ProgramDetails program={program} />
			</HoverCardContent>
		</HoverCard>
	);
}
