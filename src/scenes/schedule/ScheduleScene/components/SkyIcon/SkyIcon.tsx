import { IconCloudStorm } from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { getSkyCondition } from "../../utils/getSkyCondition";

interface SkyIconProps {
	weatherCode: number;
	className?: string;
}

export const SkyIcon = ({ weatherCode, className }: SkyIconProps) => {
	const { Icon } = getSkyCondition(weatherCode);
	return (
		<Icon
			aria-hidden
			className={cn(
				"shrink-0",
				className,
				Icon === IconCloudStorm && "text-destructive",
			)}
		/>
	);
};
