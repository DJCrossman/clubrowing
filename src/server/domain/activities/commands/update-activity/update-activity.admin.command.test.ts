import { describe, expect, it, vi } from "vitest";
import type { Context } from "@/domain/common/context";

vi.mock("@/domain/activities/common/map-to-activity-dto", () => ({
	activityInclude: {},
	mapToActivityDto: (row: unknown) => row,
}));

const { updateActivityAdminCommand } = await import(
	"./update-activity.admin.command"
);

describe("updateActivityAdminCommand", () => {
	it("leaves whether the activity is hidden as the owner set it", async () => {
		const update = vi.fn().mockResolvedValue({});
		const ctx = {
			db: { activity: { update } },
		} as unknown as Pick<Context, "db">;

		await updateActivityAdminCommand(
			{
				id: "act_1",
				type: "erg",
				name: "2k test",
				startDate: "2026-11-20T13:00:00.000Z",
				timezone: "America/Regina",
				workoutType: "distance",
				elapsedTime: 420_000,
				distance: 2000,
				athleteId: "ath_1",
				ergId: "erg_1",
				isHidden: true,
			},
			ctx,
		);

		expect(update).toHaveBeenCalledWith(
			expect.objectContaining({
				data: expect.objectContaining({ isHidden: undefined }),
			}),
		);
	});
});
