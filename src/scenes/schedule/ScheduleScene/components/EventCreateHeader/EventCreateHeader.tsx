import { Fragment } from "react";
import {
	DrawerCloseButton,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

const STEPS = [
	{ value: "event", label: "Event" },
	{ value: "workout", label: "Workout" },
] as const;

interface EventCreateHeaderProps {
	step?: "event" | "workout";
}

export function EventCreateHeader({ step }: EventCreateHeaderProps) {
	return (
		<DrawerHeader className="flex flex-row items-center justify-between gap-4 border-b pl-5 md:pl-6">
			<div>
				<DrawerTitle>New event</DrawerTitle>
				<DrawerDescription>
					Add a training, regatta, volunteer shift or social
				</DrawerDescription>
				{step && (
					<p className="mt-0.5 text-[13px] text-subtle-foreground md:hidden">
						{step === "event"
							? "Step 1 of 2 · Event"
							: "Step 2 of 2 · Workout (optional)"}
					</p>
				)}
			</div>
			{step && (
				<ol
					aria-label="Steps"
					className="ml-auto hidden items-center gap-1.5 md:flex"
				>
					{STEPS.map(({ value, label }, index) => (
						<Fragment key={value}>
							{index > 0 && <li aria-hidden className="h-px w-4 bg-input" />}
							<li
								aria-current={step === value ? "step" : undefined}
								className={cn(
									"flex h-[30px] items-center gap-2 rounded-full pr-3 pl-1.5 text-[13px] font-semibold",
									step === value
										? "bg-muted text-foreground"
										: "text-muted-foreground",
								)}
							>
								<span
									aria-hidden
									className="flex size-5 items-center justify-center rounded-full border-[1.5px] border-current text-[11px] font-bold tabular-nums"
								>
									{index + 1}
								</span>
								{label}
							</li>
						</Fragment>
					))}
				</ol>
			)}
			<DrawerCloseButton />
		</DrawerHeader>
	);
}
