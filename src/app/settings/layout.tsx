"use client";

import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { MobilePageHeader } from "@/components/mobile-page-header";
import { SiteHeader } from "@/components/site-header";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrentUser } from "@/hooks/useAuth";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const SETTING_TABS = [
	{
		label: "My Account",
		mobileTitle: "My Account",
		value: "account",
		href: routes.settings.account(),
	},
	{
		label: "My Applications",
		mobileTitle: "Connected Apps",
		value: "apps",
		href: routes.settings.apps(),
	},
	{
		label: "Rowing preferences",
		mobileTitle: "Rowing preferences",
		value: "rowing-preferences",
		href: routes.settings.rowingPreferences(),
	},
	{
		label: "Notifications",
		mobileTitle: "Notifications",
		value: "notifications",
		href: routes.settings.notifications(),
	},
];

export default function SettingsLayout({ children }: React.PropsWithChildren) {
	const pathname = usePathname();
	const router = useRouter();
	const { hasAthlete } = useCurrentUser();
	const tabs = SETTING_TABS.filter(
		({ value }) => hasAthlete || value !== "rowing-preferences",
	);

	const currentTab =
		SETTING_TABS.find((tab) => pathname === tab.href) || SETTING_TABS[0];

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
				<SiteHeader breadcrumbs={[currentTab]} />
				<div className="flex flex-1 flex-col">
					<div className="@container/main flex flex-1 flex-col gap-2">
						<MobilePageHeader
							title={currentTab.mobileTitle}
							backHref={routes.more.home()}
							backLabel="More"
							className="border-b pb-3"
						/>
						<div className="flex items-center justify-between p-4 max-md:hidden lg:px-6">
							<Heading as="h1">My Account</Heading>
						</div>
						<div className="flex flex-col gap-4 md:gap-6">
							<Tabs
								value={currentTab.value}
								className="w-full px-4 pt-2 pb-4 md:pt-0 lg:px-6"
							>
								<TabsList
									className={cn(
										"grid w-full max-md:hidden",
										tabs.length === 3 && "max-w-lg grid-cols-3",
										tabs.length === 4 && "max-w-2xl grid-cols-4",
									)}
								>
									{tabs.map((tab) => (
										<TabsTrigger
											key={tab.value}
											value={tab.value}
											onClick={() => router.push(tab.href)}
										>
											{tab.label}
										</TabsTrigger>
									))}
								</TabsList>
								<div className="md:mt-3">{children}</div>
							</Tabs>
						</div>
					</div>
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
