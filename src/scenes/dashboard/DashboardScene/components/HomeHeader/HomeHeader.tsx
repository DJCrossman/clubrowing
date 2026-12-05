import Image from "next/image";
import Link from "next/link";
import { useCurrentUser } from "@/hooks/useAuth";
import { routes } from "@/lib/routes";

export const HomeHeader = ({
	onOpenProfile,
}: {
	onOpenProfile: () => void;
}) => {
	const { user, hasAthlete, organization } = useCurrentUser();
	const initials = [user.firstName, user.lastName]
		.map((part) => part.charAt(0).toUpperCase())
		.join("");

	return (
		<header className="flex items-center gap-3">
			<Image
				src={organization?.logoUrl ?? "/logo.png"}
				alt=""
				width={36}
				height={36}
				className="size-9 rounded-[10px] md:hidden"
			/>
			<div className="min-w-0 flex-1">
				<p className="text-[13px] text-muted-foreground">
					{organization?.name ?? "Club Rowing"}
				</p>
				<h1 className="truncate text-[22px] font-bold tracking-tight md:text-[26px]">
					Hi, {user.nickname || user.firstName || "there"}
				</h1>
			</div>
			{hasAthlete && (
				<button
					type="button"
					aria-label="My profile"
					onClick={onOpenProfile}
					className="flex size-11 shrink-0 items-center justify-center rounded-full bg-input text-[15px] font-bold text-foreground md:hidden"
				>
					{initials}
				</button>
			)}
			{!hasAthlete && (
				<Link
					href={routes.settings.account()}
					aria-label="My account"
					className="flex size-11 shrink-0 items-center justify-center rounded-full bg-input text-[15px] font-bold text-foreground md:hidden"
				>
					{initials}
				</Link>
			)}
		</header>
	);
};
