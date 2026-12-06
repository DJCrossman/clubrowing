"use client";

import { IconPlus, IconRefresh } from "@tabler/icons-react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type React from "react";
import { toast } from "sonner";
import { AppSidebar } from "@/components/app-sidebar";
import { MobilePageHeader } from "@/components/mobile-page-header";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useCurrentUser } from "@/hooks/useAuth";
import { routes } from "@/lib/routes";
import { toastError } from "@/lib/toast";
import { trpcClient } from "@/lib/trpc/client";
import type { Group, Groups, Programs } from "@/lib/trpc/types";
import {
	GroupCreateDrawer,
	GroupDetailsDrawer,
	GroupTable,
} from "./components";

interface IProps {
	groups: Groups;
	programs: Programs;
	selectedGroup: Group | null;
	isCreateDrawerOpen: boolean;
}

export const GroupListScene = ({
	groups,
	programs,
	selectedGroup,
	isCreateDrawerOpen,
}: IProps) => {
	const router = useRouter();
	const { isAdmin } = useCurrentUser();
	const utils = trpcClient.useUtils();
	const { data: athletes } = trpcClient.athletes.getAthletes.useQuery(
		{ pageSize: 200 },
		{ enabled: isAdmin && !!selectedGroup },
	);
	const createGroup = trpcClient.groups.createGroup.useMutation({
		onSuccess: (group) => {
			router.push(routes.groups.view(group.id));
			router.refresh();
		},
		onError: toastError,
	});
	const updateGroup = trpcClient.groups.updateGroup.useMutation({
		onSuccess: () => router.refresh(),
		onError: toastError,
	});
	const deleteGroup = trpcClient.groups.deleteGroup.useMutation({
		onSuccess: () => {
			router.push(routes.groups.list());
			router.refresh();
		},
		onError: toastError,
	});
	const addGroupMembers = trpcClient.groups.addGroupMembers.useMutation({
		onSuccess: async () => {
			router.refresh();
			await Promise.all([
				utils.athletes.getAthletes.invalidate(),
				utils.groups.getGroups.invalidate(),
				utils.chat.getChannels.invalidate(),
			]);
		},
		onError: toastError,
	});
	const removeGroupMember = trpcClient.groups.removeGroupMember.useMutation({
		onSuccess: async () => {
			router.refresh();
			await Promise.all([
				utils.athletes.getAthletes.invalidate(),
				utils.groups.getGroups.invalidate(),
				utils.chat.getChannels.invalidate(),
			]);
		},
		onError: toastError,
	});
	const syncRca = trpcClient.activities.syncRca.useMutation({
		onSuccess: (result) => {
			toast.success("Synced from RCA", {
				description: `${result.programs.upserted} programs · ${result.memberships.upserted} memberships`,
			});
			router.refresh();
		},
		onError: toastError,
	});

	const lastSyncedAt = programs.reduce<string | null>(
		(latest, program) =>
			program.syncedAt && (!latest || program.syncedAt > latest)
				? program.syncedAt
				: latest,
		null,
	);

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
				<SiteHeader breadcrumbs={[{ label: "Groups" }]} />
				<div className="flex flex-1 flex-col">
					<div className="@container/main flex flex-1 flex-col gap-2">
						<MobilePageHeader
							title="Groups"
							backHref={routes.more.home()}
							backLabel="More"
							description="Groups target events and get their own chat channel. Link RCA programs to fill them automatically."
							className="pb-3"
							actions={
								isAdmin && (
									<Button
										size="icon-lg"
										className="rounded-xl"
										aria-label="New group"
										render={<Link href={routes.groups.create()} />}
									>
										<IconPlus />
									</Button>
								)
							}
						/>
						<div className="flex flex-wrap items-start justify-between gap-4 p-4 max-md:hidden lg:px-6">
							<div className="space-y-1">
								<Heading as="h1">Groups</Heading>
								<p className="text-muted-foreground max-w-2xl text-sm">
									Groups fill automatically from RCA membership type. Every
									group gets its own dashboard, chat and schedule.
								</p>
							</div>
							{isAdmin && (
								<div className="flex items-center gap-2">
									<Button
										variant="outline"
										disabled={syncRca.isPending}
										onClick={() => syncRca.mutate()}
									>
										{syncRca.isPending ? (
											<Loader2 className="animate-spin" />
										) : (
											<IconRefresh />
										)}
										Sync from RCA
									</Button>
									<Button render={<Link href={routes.groups.create()} />}>
										<IconPlus />
										New group
									</Button>
								</div>
							)}
						</div>
						<GroupTable
							groups={groups}
							lastSyncedAt={lastSyncedAt}
							canEdit={isAdmin}
						/>
					</div>
				</div>
			</SidebarInset>
			{isAdmin && (
				<GroupCreateDrawer
					isOpen={isCreateDrawerOpen}
					programs={programs}
					onSubmit={async (data) => {
						await createGroup.mutateAsync(data);
					}}
					onClose={() => router.push(routes.groups.list())}
				/>
			)}
			<GroupDetailsDrawer
				isOpen={!!selectedGroup}
				group={selectedGroup}
				programs={programs}
				athletes={athletes?.data ?? []}
				canEdit={isAdmin}
				onSubmit={async (data) => {
					await updateGroup.mutateAsync(data);
				}}
				onDelete={async (id) => {
					await deleteGroup.mutateAsync({ id });
				}}
				onAddMembers={async (input) => {
					await addGroupMembers.mutateAsync(input);
				}}
				onRemoveMember={async (input) => {
					await removeGroupMember.mutateAsync(input);
				}}
				onClose={() => router.push(routes.groups.list())}
			/>
		</SidebarProvider>
	);
};
