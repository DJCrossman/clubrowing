"use client";

import {
	IconApps,
	IconBell,
	IconChevronRight,
	IconKayak,
	IconLogout,
	IconMessage,
	IconSailboat2,
	IconTreadmill,
	IconUserCircle,
	IconUsers,
	IconUsersGroup,
} from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useCurrentUser } from "@/hooks/useAuth";
import { MOBILE_BREAKPOINT } from "@/hooks/useIsMobile";
import { openFeedback } from "@/lib/feedback";
import { routes } from "@/lib/routes";
import { MoreGroup, MoreRow } from "./components";

export const MoreScene = () => {
	const router = useRouter();
	const { user, isAdmin, hasAthlete } = useCurrentUser();

	// The page only exists for the mobile tab bar; wider screens use the sidebar.
	useEffect(() => {
		const query = window.matchMedia(`(min-width: ${MOBILE_BREAKPOINT}px)`);
		const redirect = () => {
			if (query.matches) router.replace(routes.dashboard.home());
		};
		redirect();
		query.addEventListener("change", redirect);
		return () => query.removeEventListener("change", redirect);
	}, [router]);

	const name =
		user.nickname ||
		[user.firstName, user.lastName.charAt(0)].filter(Boolean).join(" ");
	const initials = [user.firstName, user.lastName]
		.map((part) => part.charAt(0).toUpperCase())
		.join("");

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
				<SiteHeader breadcrumbs={[{ label: "More" }]} />
				<div className="flex w-full max-w-xl flex-col gap-5 px-4 pt-5 pb-6 lg:px-6">
					<Heading as="h1">More</Heading>
					<Link
						href={routes.settings.account()}
						className="flex items-center gap-3.5 rounded-xl border bg-card p-3.5 text-card-foreground hover:bg-muted"
					>
						<span className="flex size-13 shrink-0 items-center justify-center rounded-full bg-input text-lg font-bold text-foreground">
							{initials}
						</span>
						<span className="flex min-w-0 flex-1 flex-col gap-0.5">
							<span className="truncate text-[17px] font-semibold">{name}</span>
							<span className="truncate text-[13px] text-muted-foreground">
								{[user.phone, isAdmin ? "Admin" : "Member"]
									.filter(Boolean)
									.join(" · ")}
							</span>
						</span>
						<IconChevronRight className="size-5 shrink-0 text-faint-foreground" />
					</Link>
					<MoreGroup title="Club">
						<MoreRow
							href={routes.boats.list()}
							icon={IconSailboat2}
							tint="neutral"
						>
							Boats
						</MoreRow>
						<MoreRow
							href={routes.ergs.list()}
							icon={IconTreadmill}
							tint="neutral"
						>
							ERGs
						</MoreRow>
						{isAdmin && (
							<MoreRow
								href={routes.members.list()}
								icon={IconUsers}
								tint="green"
							>
								Members
							</MoreRow>
						)}
						<MoreRow
							href={routes.groups.list()}
							icon={IconUsersGroup}
							tint="purple"
						>
							Groups
						</MoreRow>
					</MoreGroup>
					<MoreGroup title="Settings">
						<MoreRow href={routes.settings.account()} icon={IconUserCircle}>
							My Account
						</MoreRow>
						{hasAthlete && (
							<MoreRow
								href={routes.settings.rowingPreferences()}
								icon={IconKayak}
							>
								Rowing preferences
							</MoreRow>
						)}
						<MoreRow href={routes.settings.notifications()} icon={IconBell}>
							Notifications
						</MoreRow>
						<MoreRow href={routes.settings.apps()} icon={IconApps}>
							Connected Apps
						</MoreRow>
					</MoreGroup>
					<MoreGroup>
						<MoreRow onClick={() => openFeedback()} icon={IconMessage}>
							Send feedback
						</MoreRow>
						<MoreRow
							href="/logout"
							icon={IconLogout}
							tint="red"
							prefetch={false}
						>
							Sign out
						</MoreRow>
					</MoreGroup>
					<p className="text-center text-xs text-muted-foreground">
						Club Rowing
					</p>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
};
