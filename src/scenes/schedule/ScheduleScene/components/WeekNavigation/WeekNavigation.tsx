import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

interface WeekNavigationProps {
	label: string;
	isCurrentWeek: boolean;
	onPrevious: () => void;
	onNext: () => void;
	onThisWeek: () => void;
}

export const WeekNavigation = ({
	label,
	isCurrentWeek,
	onPrevious,
	onNext,
	onThisWeek,
}: WeekNavigationProps) => (
	<div className="flex items-center gap-1.5 md:gap-2">
		<Button
			type="button"
			variant="outline"
			size="icon"
			aria-label="Previous week"
			className="md:size-control-sm"
			onClick={onPrevious}
		>
			<IconChevronLeft />
		</Button>
		<h2 className="flex-1 text-center text-[15px] font-semibold tabular-nums md:min-w-44 md:flex-none">
			{label}
		</h2>
		<Button
			type="button"
			variant="outline"
			size="icon"
			aria-label="Next week"
			className="md:size-control-sm"
			onClick={onNext}
		>
			<IconChevronRight />
		</Button>
		<Button
			type="button"
			variant="ghost"
			className="md:h-control-sm md:px-3"
			disabled={isCurrentWeek}
			onClick={onThisWeek}
		>
			This week
		</Button>
	</div>
);
