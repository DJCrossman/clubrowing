import { z } from "zod";

export const RowingSides = ["port", "starboard", "either"] as const;
export type RowingSide = (typeof RowingSides)[number];

export const RowingRiggings = ["sculling", "sweep", "either"] as const;
export type RowingRigging = (typeof RowingRiggings)[number];

export const MAX_ROWING_PREFERENCE_PEOPLE = 3;

const preferencePeopleSchema = z
	.array(z.string().trim().min(1))
	.max(MAX_ROWING_PREFERENCE_PEOPLE, {
		message: `Pick up to ${MAX_ROWING_PREFERENCE_PEOPLE} people`,
	})
	.default([])
	.transform((athleteIds) => [...new Set(athleteIds)]);

export const setRowingPreferencesSchema = z
	.object({
		side: z.enum(RowingSides).default("either"),
		rigging: z.enum(RowingRiggings).default("either"),
		willingToCox: z.boolean().default(false),
		rowWith: preferencePeopleSchema,
		avoid: preferencePeopleSchema,
	})
	.refine(
		({ rowWith, avoid }) =>
			!rowWith.some((athleteId) => avoid.includes(athleteId)),
		{ message: "Someone can't be on both lists", path: ["avoid"] },
	);

export type SetRowingPreferences = z.infer<typeof setRowingPreferencesSchema>;

export const setCrewBoatsSchema = z.object({
	eventId: z.string(),
	boatIds: z
		.array(z.string().min(1))
		.max(30)
		.transform((boatIds) => [...new Set(boatIds)]),
});

export type SetCrewBoats = z.infer<typeof setCrewBoatsSchema>;

export const updateCrewSeatsSchema = z
	.object({
		eventId: z.string(),
		seats: z
			.array(
				z.object({
					crewBoatId: z.string().min(1),
					seat: z.number().int().min(0).max(8),
					athleteId: z.string().min(1).nullable(),
					isLocked: z.boolean(),
				}),
			)
			.min(1)
			.max(100),
	})
	.refine(
		({ seats }) =>
			new Set(seats.map(({ crewBoatId, seat }) => `${crewBoatId}:${seat}`))
				.size === seats.length,
		{ message: "A seat is listed twice", path: ["seats"] },
	)
	.refine(
		({ seats }) => {
			const athleteIds = seats.flatMap(({ athleteId }) =>
				athleteId ? [athleteId] : [],
			);
			return new Set(athleteIds).size === athleteIds.length;
		},
		{ message: "Someone is in two seats", path: ["seats"] },
	);

export type UpdateCrewSeats = z.infer<typeof updateCrewSeatsSchema>;
