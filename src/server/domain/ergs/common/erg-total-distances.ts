import { DateTime } from "luxon";
import type { ViewerContext } from "@/domain/common/context";
import { CLUB_TIMEZONE } from "@/lib/schedule/week";

// An erg's total distance is its latest meter reading plus the erg activities
// rowed after that reading's day. Readings are taken after the day's rows, so
// that day's activities are already in the reading. Without a reading it is the
// sum of every erg activity on it.
export async function ergTotalDistances({
	db,
	ergIds,
}: {
	db: {
		erg_log_entry: Pick<ViewerContext["db"]["erg_log_entry"], "findMany">;
		activity: Pick<ViewerContext["db"]["activity"], "groupBy">;
	};
	ergIds: string[];
}) {
	const readings = await db.erg_log_entry.findMany({
		where: { ergId: { in: ergIds }, kind: "meters" },
		orderBy: [{ date: "desc" }, { createdAt: "desc" }],
		distinct: ["ergId"],
		select: { ergId: true, date: true, meters: true },
	});
	const readingByErg = new Map(
		readings.map((reading) => [reading.ergId, reading]),
	);

	const activitySums = await db.activity.groupBy({
		by: ["ergId"],
		where: {
			type: "erg",
			OR: [
				{ ergId: { in: ergIds.filter((id) => !readingByErg.has(id)) } },
				...readings.map((reading) => ({
					ergId: reading.ergId,
					startDate: {
						gte: DateTime.fromJSDate(reading.date, { zone: "utc" })
							.setZone(CLUB_TIMEZONE, { keepLocalTime: true })
							.plus({ days: 1 })
							.startOf("day")
							.toJSDate(),
					},
				})),
			],
		},
		_sum: { distance: true },
	});
	const activityMetersByErg = new Map(
		activitySums.map((sum) => [sum.ergId, sum._sum.distance ?? 0]),
	);

	return new Map(
		ergIds.map((id) => [
			id,
			(readingByErg.get(id)?.meters ?? 0) + (activityMetersByErg.get(id) ?? 0),
		]),
	);
}
