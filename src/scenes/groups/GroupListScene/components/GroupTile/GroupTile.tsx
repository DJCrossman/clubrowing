import { cn } from "@/lib/utils";

interface GroupTileProps {
	name: string;
	className?: string;
}

export function GroupTile({ name, className }: GroupTileProps) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-base font-bold text-foreground",
				className,
			)}
		>
			{getInitials(name)}
		</span>
	);
}

function getInitials(name: string) {
	const words = name.split(/\s+/).filter(Boolean);
	const letters =
		words.length > 1
			? words.slice(0, 2).map((word) => word.charAt(0))
			: name.slice(0, 2).split("");
	return letters.join("").toUpperCase();
}
