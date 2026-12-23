import { DateTime } from "luxon";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { boatClass, seatName } from "@/lib/crews/crew-labels";
import { CLUB_TIMEZONE } from "@/lib/schedule/week";
import type { MyCrew } from "@/lib/trpc/types";
import { cn } from "@/lib/utils";

interface MyCrewCardProps {
	myCrew: MyCrew;
}

export const MyCrewCard = ({ myCrew }: MyCrewCardProps) => {
	const { boat } = myCrew;
	const { code, description } = boatClass(boat);

	return (
		<div className="flex flex-col gap-3 rounded-xl border bg-background p-3.5 md:p-4">
			<div className="flex items-center gap-3">
				<span
					aria-hidden="true"
					className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-input text-[15px] font-bold"
				>
					{code}
				</span>
				<span className="flex min-w-0 flex-1 flex-col gap-0.5">
					<span className="truncate text-[17px] font-semibold md:text-base">
						{boat.name}
					</span>
					<span className="text-[13px] text-muted-foreground">
						{description}
					</span>
				</span>
				<span className="text-xl font-bold tracking-[-0.3px] whitespace-nowrap max-md:hidden">
					{seatName({ seat: myCrew.seat, seatCount: boat.seatCount })}
					{myCrew.side && <span className="capitalize"> · {myCrew.side}</span>}
				</span>
			</div>
			<p className="text-[22px] font-bold tracking-[-0.3px] md:hidden">
				{seatName({ seat: myCrew.seat, seatCount: boat.seatCount })}
				{myCrew.side && <span className="capitalize"> · {myCrew.side}</span>}
			</p>
			<ol
				aria-label={`${boat.name} crew, stroke to bow`}
				className="flex flex-col gap-0.5 md:grid md:grid-cols-2 md:gap-x-2"
			>
				{[
					...myCrew.crew.filter(({ seat }) => seat !== 0).reverse(),
					...myCrew.crew.filter(({ seat }) => seat === 0),
				].map((rower) => (
					<li
						key={rower.seat}
						aria-current={rower.isMe || undefined}
						className={cn(
							"flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-1 md:min-h-10 md:gap-2",
							rower.isMe && "bg-input",
						)}
					>
						<span className="flex w-16 shrink-0 flex-col md:w-13">
							<span className="text-sm font-semibold md:text-[13px]">
								{seatName({ seat: rower.seat, seatCount: boat.seatCount })}
							</span>
							{rower.side && (
								<span className="text-xs text-muted-foreground capitalize md:text-[11px]">
									{rower.side}
								</span>
							)}
						</span>
						<Avatar className="size-8 md:size-7">
							<AvatarFallback
								className={cn(
									"text-xs md:text-[11px]",
									rower.isMe && "bg-faint-foreground/40",
								)}
							>
								{rower.initials}
							</AvatarFallback>
						</Avatar>
						<span
							className={cn(
								"min-w-0 flex-1 truncate text-[15px] md:text-sm",
								rower.isMe && "font-semibold",
							)}
						>
							{rower.name}
						</span>
						{rower.isMe && (
							<span className="rounded-full border border-faint-foreground px-2 text-xs font-semibold text-subtle-foreground md:text-[11px]">
								You
							</span>
						)}
					</li>
				))}
			</ol>
			<span className="text-xs text-muted-foreground">
				Crews set{" "}
				{DateTime.fromISO(myCrew.publishedAt, { zone: CLUB_TIMEZONE }).toFormat(
					"ccc, LLL d · h:mm a",
				)}
			</span>
		</div>
	);
};
