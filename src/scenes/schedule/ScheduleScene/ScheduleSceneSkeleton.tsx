import type React from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const ScheduleSceneSkeleton = () => (
	<SidebarProvider
		style={
			{
				"--header-height": "calc(var(--spacing) * 12)",
			} as React.CSSProperties
		}
	>
		<AppSidebar />
		<SidebarInset>
			<SiteHeader breadcrumbs={[{ label: "Schedule" }]} />
			<div className="flex flex-1 flex-col gap-3 px-4 pt-4 pb-6 md:gap-5 md:pt-5 md:pb-8 lg:px-6">
				<div className="flex items-center justify-between">
					<Heading as="h1">Schedule</Heading>
				</div>
				<div className="flex flex-col gap-3">
					<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
						<Skeleton className="h-control w-full md:h-control-sm md:w-72" />
						<Skeleton className="h-9 w-72 md:h-[34px] md:w-96" />
					</div>
					<Skeleton className="h-9 w-56 md:h-[34px]" />
				</div>
				<div className="flex flex-col">
					{DAY_KEYS.map((key) => (
						<div key={key} className="flex gap-4 border-b py-4">
							<Skeleton className="hidden h-12 w-16 shrink-0 md:block" />
							<Skeleton className="h-16 flex-1" />
						</div>
					))}
				</div>
			</div>
		</SidebarInset>
	</SidebarProvider>
);
