"use client";

import { toast } from "sonner";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/useAuth";
import { toastError } from "@/lib/toast";
import { trpcClient } from "@/lib/trpc/client";
import { RowingPreferencesForm } from "./components/RowingPreferencesForm";

export const RowingPreferencesScene = () => {
	const { user } = useCurrentUser();
	const utils = trpcClient.useUtils();
	const preferences = trpcClient.users.getRowingPreferences.useQuery();
	const athletes = trpcClient.athletes.getAthletes.useQuery({ pageSize: 200 });
	const setRowingPreferences =
		trpcClient.users.setRowingPreferences.useMutation({
			onSuccess: async () => {
				await utils.users.getRowingPreferences.invalidate();
				toast.success("Rowing preferences saved");
			},
			onError: toastError,
		});

	return (
		<div className="flex w-full max-w-180 flex-col gap-4 md:gap-5">
			<Card className="md:gap-5">
				<CardHeader className="max-md:hidden">
					<CardTitle className="text-[15px] leading-none">
						Rowing preferences
					</CardTitle>
					<CardDescription className="text-[13px]">
						Auto-fill uses these when it builds crews for an on-water session.
					</CardDescription>
				</CardHeader>
				<CardContent className="max-md:px-4">
					{(!preferences.data || !athletes.data) && (
						<div className="flex flex-col gap-4">
							<Skeleton className="h-16 rounded-xl" />
							<Skeleton className="h-16 rounded-xl" />
							<Skeleton className="h-32 rounded-xl" />
						</div>
					)}
					{preferences.data && athletes.data && (
						<RowingPreferencesForm
							preferences={preferences.data}
							people={athletes.data.data
								.filter(({ id }) => id !== user.id)
								.map(({ id, name, lastName }) => ({
									athleteId: id,
									name: `${name} ${lastName}`,
									initials:
										`${name.charAt(0)}${lastName.charAt(0)}`.toUpperCase(),
								}))
								.sort((a, b) => a.name.localeCompare(b.name))}
							isSaving={setRowingPreferences.isPending}
							onSubmit={(values) => setRowingPreferences.mutate(values)}
						/>
					)}
				</CardContent>
			</Card>
		</div>
	);
};
