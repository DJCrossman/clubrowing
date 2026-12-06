import type React from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { MobilePageHeader } from "@/components/mobile-page-header";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const CHIP_KEYS = ["all", "water", "erg", "2k", "6k"];
const DAY_KEYS = ["first", "second"];
const ROW_KEYS = ["first", "second", "third", "fourth"];

export const ActivityListSceneSkeleton = () => (
	<SidebarProvider
		style={
			{
				"--header-height": "calc(var(--spacing) * 12)",
			} as React.CSSProperties
		}
	>
		<AppSidebar />
		<SidebarInset>
			<SiteHeader breadcrumbs={[{ label: "Activities" }]} />
			<div className="flex flex-1 flex-col">
				<div className="@container/main flex flex-1 flex-col gap-2">
					<MobilePageHeader
						title="Activities"
						actions={
							<>
								<Skeleton className="size-10" />
								<Skeleton className="size-10" />
							</>
						}
					/>
					<div className="flex items-center justify-between gap-3 p-4 max-md:hidden lg:px-6">
						<Heading as="h1">Activities</Heading>
						<Skeleton className="h-control w-36" />
					</div>
					<div>
						<div className="flex flex-wrap gap-1.5 px-4 pb-3 md:gap-2 md:p-4 lg:px-6">
							{CHIP_KEYS.map((key) => (
								<Skeleton
									key={key}
									className="h-9 w-12 rounded-full md:h-[34px] md:w-14"
								/>
							))}
							<Skeleton className="h-9 w-28 rounded-full md:h-[34px] md:w-32" />
						</div>
						<div className="px-4 lg:px-6">
							<div className="flex flex-col gap-4 md:hidden">
								{DAY_KEYS.map((dayKey) => (
									<div key={dayKey} className="flex flex-col gap-2">
										<Skeleton className="h-4 w-20" />
										{ROW_KEYS.map((rowKey) => (
											<div
												key={rowKey}
												className="flex items-center gap-3 rounded-xl border bg-card p-3.5"
											>
												<Skeleton className="size-10 shrink-0 rounded-xl" />
												<div className="flex min-w-0 flex-1 flex-col gap-2.5">
													<Skeleton className="h-4 w-2/5" />
													<Skeleton className="h-3 w-3/5" />
													<Skeleton className="h-3 w-1/4" />
												</div>
												<div className="flex shrink-0 flex-col items-end gap-2.5">
													<Skeleton className="h-4 w-14" />
													<Skeleton className="h-3 w-10" />
												</div>
											</div>
										))}
									</div>
								))}
							</div>
							<div className="overflow-hidden rounded-xl border bg-card max-md:hidden">
								<div className="flex h-10 items-center gap-6 border-b px-4">
									<Skeleton className="h-3 w-16" />
									<Skeleton className="h-3 w-20" />
									<Skeleton className="ml-auto h-3 w-40" />
								</div>
								{DAY_KEYS.map((dayKey) => (
									<div key={dayKey}>
										<div className="border-b bg-background px-4 py-2">
											<Skeleton className="h-4 w-20" />
										</div>
										{ROW_KEYS.map((rowKey) => (
											<div
												key={rowKey}
												className="flex h-13 items-center gap-2.5 border-b px-4"
											>
												<Skeleton className="size-8 shrink-0 rounded-lg" />
												<Skeleton className="h-4 w-40" />
												<Skeleton className="ml-auto h-4 w-48" />
											</div>
										))}
									</div>
								))}
								<div className="flex h-13 items-center justify-between px-4">
									<Skeleton className="h-4 w-24" />
									<Skeleton className="h-8 w-64" />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</SidebarInset>
	</SidebarProvider>
);
