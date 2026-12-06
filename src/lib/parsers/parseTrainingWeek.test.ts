import { describe, expect, it } from "vitest";
import { parseTrainingWeek } from "./parseTrainingWeek";

describe("parseTrainingWeek", () => {
	it("reads a header without a date as its weekday", () => {
		expect(
			parseTrainingWeek("Tuesday\nC5\n-60’ steady state", "2026-12-06"),
		).toStrictEqual([
			{
				type: "training",
				title: "Morning ERG",
				days: ["Tuesday"],
				allDay: false,
				workout: {
					description: "-60’ steady state",
					activityType: "erg",
					intensityCategory: "C5",
				},
			},
		]);
	});

	it("dates a January header pasted in late December in the new year", () => {
		expect(
			parseTrainingWeek(
				"Monday, Jan. 4\nC4\n-4x10’ @ 2k+8” w/5’ active recovery",
				"2026-12-27",
			)?.[0]?.days,
		).toEqual(["2027-01-04"]);
	});

	it("leaves the week to the AI when an earlier day has a line it cannot read", () => {
		expect(
			parseTrainingWeek(
				"Monday\nC5\n-60’\nBring a water bottle\n\nTuesday\nC6\n-60’",
				"2026-12-06",
			),
		).toBeUndefined();
	});

	it("leaves a prompt without a day header to the AI", () => {
		expect(
			parseTrainingWeek(
				"C5\n-20’ warm-up\n-3x15’ @2k+14” w/5’ active recovery",
				"2026-12-06",
			),
		).toBeUndefined();
	});
});
