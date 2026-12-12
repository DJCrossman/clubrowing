import { notFound } from "next/navigation";
import { scheduleQuerySchema } from "@/app/schedule/schedule-query";
import { parseWeekStart } from "@/lib/schedule/week";
import { GroupScheduleScene } from "@/scenes/groups";
import { createServerCaller } from "@/trpc/caller";

export default async function GroupSchedulePage({
	params,
	searchParams,
}: {
	params: Promise<{ groupId: string }>;
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
	const { groupId } = await params;
	const { week, type, eventId, action } = scheduleQuerySchema.parse(
		await searchParams,
	);
	const caller = await createServerCaller();
	const [group, initialWeek] = await Promise.all([
		caller.groups.getGroupById({ id: groupId }),
		eventId
			? undefined
			: caller.schedule.getWeek({
					weekStart: parseWeekStart(week).toISODate(),
					type: type === "all" ? undefined : type,
					groupId,
				}),
	]);
	if (!group) {
		notFound();
	}

	return (
		<GroupScheduleScene
			week={week}
			eventId={eventId}
			// The route already scopes to the group, so links leave it out.
			filters={{ type }}
			initialWeek={initialWeek}
			isCreateDrawerOpen={action === "create"}
			group={group}
		/>
	);
}
