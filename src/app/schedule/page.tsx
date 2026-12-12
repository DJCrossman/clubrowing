import { parseWeekStart } from "@/lib/schedule/week";
import { ScheduleScene } from "@/scenes/schedule";
import { createServerCaller } from "@/trpc/caller";
import { scheduleQuerySchema } from "./schedule-query";

export default async function SchedulePage({
	searchParams,
}: {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
	const { week, type, group, eventId, action } = scheduleQuerySchema.parse(
		await searchParams,
	);
	if (eventId) {
		return (
			<ScheduleScene
				week={week}
				eventId={eventId}
				filters={{ type, group }}
				isCreateDrawerOpen={action === "create"}
			/>
		);
	}

	const caller = await createServerCaller();
	const [initialWeek, initialGroups] = await Promise.all([
		caller.schedule.getWeek({
			weekStart: parseWeekStart(week).toISODate(),
			type: type === "all" ? undefined : type,
			groupId: group,
		}),
		caller.groups.getGroups(),
	]);

	return (
		<ScheduleScene
			week={week}
			filters={{ type, group }}
			initialWeek={initialWeek}
			initialGroups={initialGroups}
			isCreateDrawerOpen={action === "create"}
		/>
	);
}
