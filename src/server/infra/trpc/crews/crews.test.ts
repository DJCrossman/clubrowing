import { describe, expect, it, vi } from "vitest";
import type { Context } from "@/domain/common/context";
import { clearCrewsProcedure } from "@/trpc/crews/commands/clear-crews.procedure";
import { publishCrewsProcedure } from "@/trpc/crews/commands/publish-crews.procedure";
import { getCrewsProcedure } from "@/trpc/crews/queries/get-crews.procedure";
import { getMyCrewProcedure } from "@/trpc/crews/queries/get-my-crew.procedure";
import { router } from "@/trpc/init";
import { getRowingPreferencesProcedure } from "@/trpc/users/queries/get-rowing-preferences.procedure";

const PREFERENCE_KEYS = ["willingToCox", "rowWith", "avoid", "preference"];

const athletes = [
	athlete({ id: "ath_morgan", userId: "user_morgan", firstName: "Morgan" }),
	athlete({ id: "ath_riley", userId: "user_riley", firstName: "Riley" }),
	athlete({ id: "ath_avery", userId: "user_avery", firstName: "Avery" }),
];

const preferences = [
	{
		athleteId: "ath_morgan",
		side: "port",
		rigging: "sweep",
		willingToCox: true,
	},
	{
		athleteId: "ath_riley",
		side: "starboard",
		rigging: "sculling",
		willingToCox: false,
	},
];

const preferencePeople = [
	{ athleteId: "ath_morgan", otherAthleteId: "ath_riley", kind: "avoid" },
	{ athleteId: "ath_riley", otherAthleteId: "ath_morgan", kind: "with" },
];

const appRouter = router({
	users: router({ getRowingPreferences: getRowingPreferencesProcedure }),
	crews: router({
		getCrews: getCrewsProcedure,
		getMyCrew: getMyCrewProcedure,
		clearCrews: clearCrewsProcedure,
		publishCrews: publishCrewsProcedure,
	}),
});

describe("users.getRowingPreferences", () => {
	it("gives a member their own preferences", async () => {
		const { caller } = callerFor({ userId: "user_morgan" });

		await expect(caller.users.getRowingPreferences()).resolves.toEqual({
			side: "port",
			rigging: "sweep",
			willingToCox: true,
			rowWith: [],
			avoid: [{ athleteId: "ath_riley", name: "Riley Oarsby", initials: "RO" }],
		});
	});

	it("gives another member theirs, never the first member's", async () => {
		const { caller, db } = callerFor({ userId: "user_riley" });

		const result = await caller.users.getRowingPreferences();

		expect(result).toMatchObject({ side: "starboard", rigging: "sculling" });
		expect(result.rowWith.map(({ athleteId }) => athleteId)).toEqual([
			"ath_morgan",
		]);
		expect(db.rowing_preference.findUnique).toHaveBeenCalledWith(
			expect.objectContaining({ where: { athleteId: "ath_riley" } }),
		);
	});

	it("gives an admin only their own, empty preferences", async () => {
		const { caller, db } = callerFor({ userId: "user_avery", isAdmin: true });

		await expect(caller.users.getRowingPreferences()).resolves.toEqual({
			side: "either",
			rigging: "either",
			willingToCox: false,
			rowWith: [],
			avoid: [],
		});
		expect(db.rowing_preference_person.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: { athleteId: "ath_avery" } }),
		);
	});

	it("refuses an admin without a member row", async () => {
		const { caller } = callerFor({ userId: "user_coach", isAdmin: true });

		await expect(caller.users.getRowingPreferences()).rejects.toMatchObject({
			code: "FORBIDDEN",
		});
	});
});

describe("crews", () => {
	it("show the coach the crews without anyone's preferences", async () => {
		const { caller, db } = callerFor({ userId: "user_avery", isAdmin: true });

		const crews = await caller.crews.getCrews({ eventId: "evt_row" });

		expect(crews.boats[0].seats.map(({ athleteId }) => athleteId)).toEqual([
			"ath_riley",
			"ath_morgan",
		]);
		for (const key of PREFERENCE_KEYS) {
			expect(keysOf(crews)).not.toContain(key);
		}
		expect(db.rowing_preference.findMany).not.toHaveBeenCalled();
		expect(db.rowing_preference.findUnique).not.toHaveBeenCalled();
		expect(db.rowing_preference_person.findMany).not.toHaveBeenCalled();
	});

	it("show a member their boat without anyone's preferences", async () => {
		const { caller, db } = callerFor({ userId: "user_morgan" });

		const crew = await caller.crews.getMyCrew({ eventId: "evt_row" });

		expect(crew).toMatchObject({ seat: 2, side: "port" });
		expect(crew?.crew.map(({ isMe }) => isMe)).toEqual([false, true]);
		for (const key of PREFERENCE_KEYS) {
			expect(keysOf(crew)).not.toContain(key);
		}
		expect(db.rowing_preference.findUnique).not.toHaveBeenCalled();
		expect(db.rowing_preference_person.findMany).not.toHaveBeenCalled();
	});

	it("are for on-water sessions only", async () => {
		const { caller } = callerFor({
			userId: "user_avery",
			isAdmin: true,
			activityType: "erg",
		});

		await expect(
			caller.crews.getCrews({ eventId: "evt_row" }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("tell a member pushed out of a published boat, after the response", async () => {
		const { caller, services } = callerFor({
			userId: "user_avery",
			isAdmin: true,
		});

		await caller.crews.clearCrews({ eventId: "evt_row" });
		const [task] = services.taskManager.runAfterResponse.mock.calls[0];
		await task();

		expect(services.push.sendPush).toHaveBeenCalledWith(["ath_morgan"], {
			title: "Your boat for Morning row",
			body: "You're no longer in a boat",
			url: "/schedule?eventId=evt_row",
			tag: "crew-evt_row",
			scope: "schedule",
		});
		expect(services.push.sendPush).toHaveBeenCalledTimes(2);
	});

	it("tell each member their seat by name when the crews are published", async () => {
		const { caller, services } = callerFor({
			userId: "user_avery",
			isAdmin: true,
			isPublished: false,
		});

		await caller.crews.publishCrews({ eventId: "evt_row" });
		const [task] = services.taskManager.runAfterResponse.mock.calls[0];
		await task();

		expect(services.push.sendPush).toHaveBeenCalledWith(
			["ath_riley"],
			expect.objectContaining({ body: "Odd Couple · Bow · Starboard" }),
		);
		expect(services.push.sendPush).toHaveBeenCalledWith(
			["ath_morgan"],
			expect.objectContaining({ body: "Odd Couple · Stroke · Port" }),
		);
	});
});

function callerFor({
	userId,
	isAdmin = false,
	activityType = "water",
	isPublished = true,
}: {
	userId: string;
	isAdmin?: boolean;
	activityType?: string;
	isPublished?: boolean;
}) {
	const seats = [
		{ seat: 1, athleteId: "ath_riley", isLocked: false },
		{ seat: 2, athleteId: "ath_morgan", isLocked: false },
	];
	const boat = {
		id: "boat_pair",
		name: "Odd Couple",
		seats: "2",
		rigging: "sweep",
	};
	const db = {
		athlete: {
			findUnique: vi.fn(
				async ({ where }: { where: { userId: string } }) =>
					athletes.find((row) => row.userId === where.userId) ?? null,
			),
			findMany: vi.fn(async ({ where }: { where: { id: { in: string[] } } }) =>
				athletes.filter(({ id }) => where.id.in.includes(id)),
			),
		},
		rowing_preference: {
			findUnique: vi.fn(
				async ({ where }: { where: { athleteId: string } }) =>
					preferences.find(({ athleteId }) => athleteId === where.athleteId) ??
					null,
			),
			findMany: vi.fn(async () => preferences),
		},
		rowing_preference_person: {
			findMany: vi.fn(async ({ where }: { where: { athleteId: string } }) =>
				preferencePeople
					.filter(({ athleteId }) => athleteId === where.athleteId)
					.map(({ kind, otherAthleteId }) => ({
						kind,
						otherAthlete: athletes.find(({ id }) => id === otherAthleteId),
					})),
			),
		},
		event: {
			findUnique: vi.fn(async () => ({
				id: "evt_row",
				type: "training",
				title: "Morning row",
				startAt: new Date("2026-06-02T12:00:00Z"),
				endAt: null,
				allDay: false,
				timezone: "America/Regina",
				workout: { activityType },
			})),
		},
		event_crew: {
			findUnique: vi.fn(async () => {
				if (!isPublished) return null;
				return {
					id: "evt_crew_1",
					publishedAt: new Date("2026-06-01T00:00:00Z"),
				};
			}),
			create: vi.fn(async () => ({ id: "evt_crew_1" })),
		},
		event_rsvp: {
			findMany: vi.fn(async () => [
				{ athleteId: "ath_morgan", status: "yes" },
				{ athleteId: "ath_riley", status: "yes" },
			]),
		},
		boat: { findMany: vi.fn(async () => [boat]) },
		crew_boat: {
			findMany: vi.fn(async () => [{ id: "crew_boat_1", boat, seats }]),
		},
		crew_seat: {
			findMany: vi.fn(async () =>
				seats.map(({ seat, athleteId }) => ({
					athleteId,
					seat,
					crewBoat: { boat },
				})),
			),
			findUnique: vi.fn(async () => ({
				seat: 2,
				crewBoat: {
					boat,
					seats: seats.map(({ seat, athleteId }) => ({
						seat,
						athlete: athletes.find(({ id }) => id === athleteId),
					})),
				},
			})),
			deleteMany: vi.fn(async () => {
				seats.splice(0, seats.length);
				return { count: 2 };
			}),
		},
	};
	const services = {
		push: {
			isConfigured: true,
			publicKey: null,
			sendPush: vi.fn(async () => ({
				reached: 1,
				sent: 1,
				failed: 0,
				removed: 0,
				skipped: 0,
			})),
		},
		taskManager: {
			runAfterResponse: vi.fn((_task: () => Promise<unknown>) => {}),
		},
	} satisfies Pick<Context["services"], "push" | "taskManager">;
	const caller = appRouter.createCaller({
		db,
		services,
		origin: "http://localhost",
		user: { id: userId, isAdmin },
	} as never);
	return { caller, db, services };
}

function athlete({
	id,
	userId,
	firstName,
}: {
	id: string;
	userId: string;
	firstName: string;
}) {
	return {
		id,
		userId,
		firstName,
		lastName: "Oarsby",
		nickname: null,
		dateJoined: new Date("2020-04-01T00:00:00Z"),
		memberships: [],
	};
}

function keysOf(value: unknown): string[] {
	if (Array.isArray(value)) return value.flatMap(keysOf);
	if (typeof value !== "object" || value === null) return [];
	return Object.entries(value).flatMap(([key, child]) => [
		key,
		...keysOf(child),
	]);
}
