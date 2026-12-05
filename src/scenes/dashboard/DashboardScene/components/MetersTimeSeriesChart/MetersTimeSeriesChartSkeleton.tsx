import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function MetersTimeSeriesChartSkeleton() {
	return (
		<Card className="@container/card gap-3.5 py-3.5 md:gap-5 md:pt-5 md:pb-4">
			<CardHeader className="px-3.5 md:px-6">
				<Skeleton className="h-5 w-full max-w-40" />
				<Skeleton className="mt-2 h-4 w-full max-w-56" />
				<CardAction>
					<Skeleton className="h-8 w-28 @[767px]/card:w-40" />
				</CardAction>
			</CardHeader>
			<CardContent className="px-3.5 md:px-6">
				<Skeleton className="aspect-auto h-[250px] w-full" />
			</CardContent>
		</Card>
	);
}
