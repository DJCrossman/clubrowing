import type { ReactNode } from "react";

export const MoreGroup = ({
	title,
	children,
}: {
	title?: string;
	children: ReactNode;
}) => (
	<section className="flex flex-col gap-1.5">
		{title && (
			<h2 className="px-1 text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">
				{title}
			</h2>
		)}
		<div className="divide-y overflow-hidden rounded-xl border bg-card text-card-foreground">
			{children}
		</div>
	</section>
);
