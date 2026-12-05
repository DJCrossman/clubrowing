import { DataTableSkeleton } from "@/components/ui/data-table-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function LeaderboardTableSkeleton() {
	return (
		<div className="flex w-full flex-col justify-start gap-3">
			<div className="flex items-center justify-between">
				<Skeleton className="h-9 w-[240px]" />
				<Skeleton className="h-8 w-32" />
			</div>
			<DataTableSkeleton columns={6} rows={10} />
		</div>
	);
}
