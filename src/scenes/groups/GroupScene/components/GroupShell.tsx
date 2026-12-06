"use client";

import { IconUsers } from "@tabler/icons-react";
import type React from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { ChannelNotificationToggle } from "@/components/channel-notification-toggle";
import { ChannelIcon } from "@/components/chat/channel-icon";
import {
	ChatHeader,
	type ChatHeaderChannel,
} from "@/components/chat/chat-header";
import { type GroupTab, GroupTabs } from "@/components/group-tabs";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import type { NotificationPreferences } from "@/lib/notifications";
import { routes } from "@/lib/routes";
import type { Group } from "@/lib/trpc/types";

interface GroupShellProps {
	group: Group;
	active: GroupTab;
	notificationPreferences: NotificationPreferences;
	isLoadingNotifications: boolean;
	onNotificationPreferenceChange: (scope: string, isEnabled: boolean) => void;
	/** Shown between the group's header and its page. */
	banner: React.ReactNode;
	children: React.ReactNode;
}

export const GroupShell = ({
	group,
	active,
	notificationPreferences,
	isLoadingNotifications,
	onNotificationPreferenceChange,
	banner,
	children,
}: GroupShellProps) => {
	const channel: ChatHeaderChannel = {
		id: group.channelId,
		kind: "group",
		name: group.name,
		memberCount: group.memberCount,
		members: [],
	};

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
				<SiteHeader
					breadcrumbs={[
						{ label: "Groups", href: routes.groups.list() },
						{ label: group.name },
					]}
				/>
				<div className="contents md:hidden">
					<ChatHeader
						channel={channel}
						notificationPreferences={notificationPreferences}
						isLoadingNotifications={isLoadingNotifications}
						onNotificationPreferenceChange={onNotificationPreferenceChange}
						backHref={routes.groups.list()}
					>
						<GroupTabs
							groupId={group.id}
							channelId={group.channelId}
							active={active}
						/>
					</ChatHeader>
				</div>
				<div className="flex shrink-0 flex-wrap items-center gap-4 border-b px-4 pt-5 pb-4 max-md:hidden lg:px-6">
					<div className="flex min-w-0 items-center gap-2.5">
						<ChannelIcon
							channel={channel}
							className="size-5.5 text-muted-foreground"
						/>
						<Heading as="h1">{group.name}</Heading>
					</div>
					<GroupTabs
						groupId={group.id}
						channelId={group.channelId}
						active={active}
						size="page"
					/>
					<div className="ml-auto flex items-center gap-2.5">
						<span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
							<IconUsers className="size-[15px]" />
							{group.memberCount}{" "}
							{group.memberCount === 1 ? "member" : "members"}
						</span>
						<ChannelNotificationToggle
							channelId={group.channelId}
							preferences={notificationPreferences}
							isLoading={isLoadingNotifications}
							onPreferenceChange={onNotificationPreferenceChange}
							className="border border-input md:size-control-sm"
						/>
					</div>
				</div>
				{banner}
				{children}
			</SidebarInset>
		</SidebarProvider>
	);
};
