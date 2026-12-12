import {
	DrawerCloseButton,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";

export const EventDetailsDrawerSkeleton = () => (
	<>
		<DrawerHeader className="flex flex-row items-center justify-between gap-3 border-b pl-5 md:pl-6">
			<DrawerTitle className="sr-only">Loading event</DrawerTitle>
			<Skeleton className="h-7 w-48" />
			<DrawerCloseButton />
		</DrawerHeader>
		<div className="flex-1 space-y-4 px-5 pt-4 pb-5 md:px-6 md:pt-5 md:pb-6">
			<Skeleton className="h-5 w-24" />
			<Skeleton className="h-12 w-full" />
			<Skeleton className="h-12 w-full" />
			<Skeleton className="h-12 w-2/3" />
		</div>
	</>
);
