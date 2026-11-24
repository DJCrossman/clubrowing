import { describe, expect, it, vi } from "vitest";
import type { AuthenticatedContext } from "@/domain/common/context";

vi.mock("@/domain/activities/common/map-to-activity-dto", () => ({
	activityInclude: {},
	mapToActivityDto: (row: unknown) => row,
}));

const { createActivityMemberCommand } = await import(
	"./create-activity.member.command"
);

describe("createActivityMemberCommand", () => {
	it("logs the activity for the member's own athlete, whatever athlete the input names", async () => {
		const create = vi.fn().mockResolvedValue({ athleteId: "ath_me" });
		const runAfterResponse = vi.fn();
		const ctx = {
			db: { activity: { create } },
			services: { taskManager: { runAfterResponse }, push: {} },
			athlete: { id: "ath_me" },
		} as unknown as Pick<AuthenticatedContext, "db" | "services" | "athlete">;

		await createActivityMemberCommand(
			{
				type: "erg",
				name: "2k test",
				startDate: "2026-11-20T13:00:00.000Z",
				timezone: "America/Regina",
				workoutType: "distance",
				elapsedTime: 420_000,
				distance: 2000,
				athleteId: "ath_someone_else",
				ergId: "erg_1",
			},
			ctx,
		);

		expect(create).toHaveBeenCalledWith(
			expect.objectContaining({
				data: expect.objectContaining({ athleteId: "ath_me" }),
			}),
		);
		expect(runAfterResponse).not.toHaveBeenCalled();
	});
});
