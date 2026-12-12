import { Skeleton } from "@/components/ui/skeleton";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const WeekSkeleton = () => (
	<div className="flex flex-col">
		{DAY_KEYS.map((key) => (
			<div key={key} className="flex gap-4 border-b py-4">
				<Skeleton className="hidden h-12 w-16 shrink-0 md:block" />
				<Skeleton className="h-16 flex-1" />
			</div>
		))}
	</div>
);
