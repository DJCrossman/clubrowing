import { describe, expect, it, vi } from "vitest";
import { ergTotalDistances } from "./erg-total-distances";

type Reading = { ergId: string; date: Date; meters: number };
type Activity = { ergId: string; startDate: Date; distance: number };
type ActivityFilter = {
	ergId: string | { in: string[] };
	startDate?: { gte: Date };
};

describe("ergTotalDistances", () => {
	it("adds up the erg's activities when it has no meter reading", async () => {
		const totals = await ergTotalDistances({
			db: createDb({
				readings: [],
				activities: [
					{
						ergId: "erg_1",
						startDate: new Date("2026-11-10T13:00:00Z"),
						distance: 5000,
					},
					{
						ergId: "erg_1",
						startDate: new Date("2026-11-12T13:00:00Z"),
						distance: 2000,
					},
				],
			}),
			ergIds: ["erg_1", "erg_2"],
		});

		expect(totals).toEqual(
			new Map([
				["erg_1", 7000],
				["erg_2", 0],
			]),
		);
	});

	it("starts from the latest reading and counts only activities after that day in Regina", async () => {
		const totals = await ergTotalDistances({
			db: createDb({
				readings: [
					{ ergId: "erg_1", date: new Date("2026-11-16"), meters: 4812300 },
				],
				activities: [
					// 11:30 pm on Nov 16 in Regina, already in the reading
					{
						ergId: "erg_1",
						startDate: new Date("2026-11-17T05:30:00Z"),
						distance: 6000,
					},
					// 6 am on Nov 17 in Regina, rowed after the reading
					{
						ergId: "erg_1",
						startDate: new Date("2026-11-17T12:00:00Z"),
						distance: 2000,
					},
				],
			}),
			ergIds: ["erg_1"],
		});

		expect(totals.get("erg_1")).toBe(4814300);
	});
});

function createDb({
	readings,
	activities,
}: {
	readings: Reading[];
	activities: Activity[];
}) {
	return {
		erg_log_entry: { findMany: vi.fn().mockResolvedValue(readings) },
		activity: {
			groupBy: vi
				.fn()
				.mockImplementation(
					async ({ where }: { where: { OR: ActivityFilter[] } }) => {
						const matching = activities.filter((activity) =>
							where.OR.some((filter) => {
								if (typeof filter.ergId === "string") {
									return (
										filter.ergId === activity.ergId &&
										activity.startDate >= (filter.startDate?.gte ?? new Date(0))
									);
								}
								return filter.ergId.in.includes(activity.ergId);
							}),
						);
						return [...new Set(matching.map((activity) => activity.ergId))].map(
							(ergId) => ({
								ergId,
								_sum: {
									distance: matching
										.filter((activity) => activity.ergId === ergId)
										.reduce((sum, activity) => sum + activity.distance, 0),
								},
							}),
						);
					},
				),
		},
	};
}
