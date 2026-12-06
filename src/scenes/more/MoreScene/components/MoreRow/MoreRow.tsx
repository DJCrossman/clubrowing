import { IconChevronRight, type IconProps } from "@tabler/icons-react";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

const TINTS = {
	neutral: "bg-muted text-foreground/80",
	green: "bg-success-tint text-success",
	purple: "bg-erg-tint text-erg",
	red: "bg-destructive-tint text-destructive",
};

export const MoreRow = ({
	href,
	onClick,
	icon: Icon,
	tint = "neutral",
	prefetch,
	children,
}: {
	icon: ComponentType<IconProps>;
	tint?: keyof typeof TINTS;
	prefetch?: boolean;
	children: ReactNode;
} & (
	| { href: string; onClick?: never }
	| { href?: never; onClick: () => void }
)) => {
	const content = (
		<>
			<span
				className={cn(
					"flex size-8 shrink-0 items-center justify-center rounded-[9px]",
					TINTS[tint],
				)}
			>
				<Icon className="size-[18px]" />
			</span>
			<span className="flex-1 truncate text-base">{children}</span>
			{!onClick && tint !== "red" && (
				<IconChevronRight className="size-[18px] shrink-0 text-faint-foreground" />
			)}
		</>
	);
	const className = cn(
		"flex min-h-13 items-center gap-3 px-3.5 hover:bg-muted",
		tint === "red" && "text-destructive",
	);
	if (onClick) {
		return (
			<button
				type="button"
				onClick={onClick}
				className={cn(className, "w-full text-left")}
			>
				{content}
			</button>
		);
	}
	return (
		<Link href={href} prefetch={prefetch} className={className}>
			{content}
		</Link>
	);
};
