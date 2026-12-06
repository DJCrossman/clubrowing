import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ClubWeekCardProps {
	title: ReactNode;
	action?: ReactNode;
	className?: string;
	children: ReactNode;
}

export const ClubWeekCard = ({
	title,
	action,
	className,
	children,
}: ClubWeekCardProps) => (
	<section
		className={cn(
			"flex flex-col gap-2.5 rounded-xl border bg-card p-3.5 text-card-foreground md:p-4",
			className,
		)}
	>
		<div className="flex min-h-7 items-center justify-between gap-2 md:min-h-[30px]">
			<h3 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground md:text-[13px]">
				{title}
			</h3>
			{action}
		</div>
		{children}
	</section>
);

export const CountBadge = ({ count }: { count: number }) => (
	<span className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-sidebar-primary px-1.5 text-xs font-semibold text-sidebar-primary-foreground">
		{count > 99 ? "99+" : count}
	</span>
);
