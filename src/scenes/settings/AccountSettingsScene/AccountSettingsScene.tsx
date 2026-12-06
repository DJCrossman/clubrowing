"use client";

import { UserProfile } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { DateTime } from "luxon";
import { toast } from "sonner";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useCurrentUser } from "@/hooks/useAuth";
import { trpcClient } from "@/lib/trpc/client";
import { AccountForm } from "./components";

export const AccountSettingsScene = () => {
	const { user, hasAthlete } = useCurrentUser();
	const queryClient = useQueryClient();
	const updateUserProfile = trpcClient.users.updateUserProfile.useMutation();

	if (!hasAthlete) {
		return (
			<UserProfile
				routing="hash"
				appearance={{
					variables: {
						colorBackground: "#09090b",
						colorInputBackground: "#18181b",
						colorInputText: "#fafafa",
						colorText: "#fafafa",
						colorTextSecondary: "#a1a1aa",
						colorPrimary: "#fafafa",
						colorNeutral: "#fafafa",
					},
				}}
			/>
		);
	}

	const initials = [user.firstName, user.lastName]
		.map((part) => part.charAt(0).toUpperCase())
		.join("");
	const memberSince =
		user.dateJoined &&
		DateTime.fromISO(user.dateJoined).toLocaleString({
			month: "long",
			year: "numeric",
		});

	return (
		<div className="flex w-full max-w-180 flex-col gap-4 md:gap-5">
			<div className="flex items-center gap-3.5 md:gap-4">
				<span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-input text-2xl font-bold text-foreground">
					{initials}
				</span>
				<div className="min-w-0">
					<p className="truncate text-xl font-bold tracking-tight md:text-lg md:font-semibold">
						{[user.firstName, user.lastName].filter(Boolean).join(" ")}
					</p>
					{memberSince && (
						<p className="text-[15px] text-muted-foreground md:text-[13px]">
							Member since {memberSince}
						</p>
					)}
				</div>
			</div>
			<Card className="md:gap-5">
				<CardHeader className="max-md:hidden">
					<CardTitle className="text-[15px] leading-none">My Account</CardTitle>
					<CardDescription className="text-[13px]">
						Manage your personal information and preferences
					</CardDescription>
				</CardHeader>
				<CardContent className="max-md:px-4">
					<AccountForm
						user={{
							...user,
							nickname: user.nickname ?? undefined,
							email: user.email ?? undefined,
							dateJoined: user.dateJoined ?? undefined,
							heightInCm: user.heightInCm ?? undefined,
							weightInKg: user.weightInKg ?? undefined,
						}}
						onSubmit={async (data) => {
							try {
								await updateUserProfile.mutateAsync(data);
								await queryClient.invalidateQueries();
								toast.success("Profile updated successfully");
							} catch {
								toast.error("Failed to update profile");
							}
						}}
					/>
				</CardContent>
			</Card>
		</div>
	);
};
