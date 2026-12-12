"use client";

import type React from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { routes } from "@/lib/routes";
import { trpcClient } from "@/lib/trpc/client";
import type { GroupsResult } from "@/lib/trpc/types";
import { ScheduleView, type ScheduleViewProps } from "./ScheduleView";

interface ScheduleSceneProps extends ScheduleViewProps {
	initialGroups?: GroupsResult;
}

export const ScheduleScene = ({
	initialGroups,
	...props
}: ScheduleSceneProps) => {
	const groups = trpcClient.groups.getGroups.useQuery(undefined, {
		initialData: initialGroups,
	});

	return (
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
				<ScheduleView
					{...props}
					title={<Heading as="h1">Schedule</Heading>}
					scheduleRoutes={routes.schedule}
					groups={groups.data?.data}
				/>
			</SidebarInset>
		</SidebarProvider>
	);
};
