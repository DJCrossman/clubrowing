import type React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterChipProps
	extends Omit<React.ComponentProps<typeof Button>, "variant" | "size"> {
	isActive: boolean;
}

export const FilterChip = ({
	isActive,
	className,
	...props
}: FilterChipProps) => (
	<Button
		type="button"
		size="sm"
		variant={isActive ? "default" : "outline"}
		aria-pressed={isActive}
		className={cn(
			"h-9 rounded-full px-2.5 text-xs font-semibold md:h-[34px] md:px-3.5 md:text-[13px]",
			className,
		)}
		{...props}
	/>
);
