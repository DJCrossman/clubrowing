import { describe, expect, it } from "vitest";
import type { ParsedPromptEvent } from "@/app/api/v1/events/parse-prompt/route";
import { eventFormSchema } from "@/schemas";
import { getPromptEventFormValues } from "./getPromptEventFormValues";

const training = {
	type: "training",
	title: "Morning erg",
	date: "2026-11-02",
	allDay: false,
	startTime: "06:00",
	endTime: "07:00",
	workout: {
		description: "60' steady state",
		activityType: "erg",
		intensityCategory: "C6",
	},
} as const;

describe("getPromptEventFormValues", () => {
	it("fills the workout from its parsed description", () => {
		const values = getPromptEventFormValues({
			event: training,
			parsedWorkout: {
				workoutType: "time",
				elapsedTime: 3_600_000,
				intervalCount: 1,
			},
		});
		const event = eventFormSchema.parse(values);
		expect(event.title).toBe("Morning erg");
		expect(event.workout).toMatchObject({
			description: "60' steady state",
			activityType: "erg",
			workoutType: "time",
			elapsedTime: 3_600_000,
		});
	});

	it("keeps a piece rowed at an open rate", () => {
		const values = getPromptEventFormValues({
			event: training,
			parsedWorkout: {
				workoutType: "time",
				elapsedTime: 5_400_000,
				intervalCount: 4,
				fragments: [
					{
						rate: null,
						elapsedTime: 60_000,
						relativeTo: "2K",
						relativeSplitMs: 6000,
					},
				],
			},
		});
		expect(eventFormSchema.parse(values).workout?.fragments).toHaveLength(1);
	});

	it("falls back to an other workout when the length is missing", () => {
		const unparsed = getPromptEventFormValues({ event: training });
		expect(eventFormSchema.parse(unparsed).workout?.workoutType).toBe("other");
		const unmeasured = getPromptEventFormValues({
			event: training,
			parsedWorkout: {
				workoutType: "distance",
				intervalCount: 4,
			},
		});
		expect(eventFormSchema.parse(unmeasured).workout?.workoutType).toBe(
			"other",
		);
	});

	it("drops an end time that isn't after the start time", () => {
		const values = getPromptEventFormValues({
			event: {
				type: "training",
				title: "Evening row",
				date: "2026-11-02",
				allDay: false,
				startTime: "17:00",
			},
		});
		expect(values.endTime).toBe("");
		expect(eventFormSchema.parse(values).workout).toBeNull();
	});

	it("gives a session without a time the start of the day's one empty training session", () => {
		const untimed: ParsedPromptEvent = {
			type: "training",
			title: "Morning erg",
			date: "2026-12-12",
			allDay: false,
		};
		expect(
			getPromptEventFormValues({
				event: untimed,
				emptySessionStartTimes: ["07:00"],
			}),
		).toMatchObject({ allDay: false, startTime: "07:00" });
		expect(
			getPromptEventFormValues({
				event: untimed,
				emptySessionStartTimes: ["07:00", "17:00"],
			}).startTime,
		).toBe("06:00");
		expect(
			getPromptEventFormValues({
				event: training,
				emptySessionStartTimes: ["07:00"],
			}).startTime,
		).toBe("06:00");
	});

	it("keeps an all-day regatta and gives volunteer shifts a spot", () => {
		const regatta = getPromptEventFormValues({
			event: {
				type: "regatta",
				title: "Wascana Regatta",
				date: "2026-11-07",
				allDay: true,
			},
		});
		expect(eventFormSchema.parse(regatta)).toMatchObject({
			allDay: true,
			endAt: null,
		});
		const shift = getPromptEventFormValues({
			event: {
				type: "volunteer",
				title: "Dock setup",
				date: "2026-11-08",
				allDay: false,
				startTime: "09:00",
			},
		});
		expect(eventFormSchema.parse(shift).volunteerSpots).toBe(1);
	});
});
