import { DateTime } from "luxon";
import type { PromptEvent } from "@/app/api/v1/events/parse-prompt/route";
import { IntensityCategories, type IntensityCategory } from "@/schemas";
import { parseWorkoutDescription } from "./parseWorkoutDescription";

const MONTHS = [
	"jan",
	"feb",
	"mar",
	"apr",
	"may",
	"jun",
	"jul",
	"aug",
	"sep",
	"oct",
	"nov",
	"dec",
];
const DAY_HEADER = new RegExp(
	String.raw`^(monday|tuesday|wednesday|thursday|friday|saturday|sunday)(?:,?\s+(${MONTHS.join("|")})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?)?$`,
	"i",
);
const INTENSITY_LINE = /^(C[1-6])(?:\s*\/\s*(C[1-6]))?$/;
const OFF_LINE = /^off$/i;
const OPTIONAL_LINE = /\bor\s+off$/i;
const TIMED_LINE = /^(\d{1,2})(?::([0-5]\d))?\s*([ap])\.?m\.?\s+(\S.*)$/i;
const BULLET = /^[-•–]/;

// Reads a coach's week written as blocks under day headers ("Monday, Dec. 7",
// then "C5", then "-20' warm-up" bullets) without the AI. Anything it cannot
// place gives undefined, so the whole prompt goes to the AI instead.
export function parseTrainingWeek(
	prompt: string,
	startDate: string,
): PromptEvent[] | undefined {
	const lines = prompt
		.split(/\r\n?|\n|[\u2028\u2029]/)
		.map((line) => line.trim());
	const firstHeader = lines.findIndex((line) => DAY_HEADER.test(line));
	if (firstHeader < 0) {
		return undefined;
	}
	const blocks: { header: RegExpMatchArray; lines: string[] }[] = [];
	for (const line of lines.slice(firstHeader)) {
		const header = line.match(DAY_HEADER);
		if (header) {
			blocks.push({ header, lines: [] });
		} else {
			blocks.at(-1)?.lines.push(line);
		}
	}

	const events: PromptEvent[] = [];
	for (const [index, block] of blocks.entries()) {
		const day = findHeaderDay({ header: block.header, startDate });
		if (!day) {
			return undefined;
		}
		let intensityCategory: IntensityCategory = "C6";
		let hasIntensity = false;
		let isOff = false;
		const workoutLines: string[] = [];
		const timedEvents: PromptEvent[] = [];
		for (const line of block.lines) {
			if (!line) {
				continue;
			}
			const intensity = line.toUpperCase().match(INTENSITY_LINE);
			if (intensity) {
				// With two categories ("C5/C4") the session is held to the harder.
				intensityCategory =
					IntensityCategories.find((category) =>
						intensity.includes(category),
					) ?? intensityCategory;
				hasIntensity = true;
				continue;
			}
			if (OFF_LINE.test(line) || OPTIONAL_LINE.test(line)) {
				isOff = true;
				continue;
			}
			const timedEvent = findTimedEvent(line);
			if (timedEvent) {
				timedEvents.push({
					type: "training",
					days: [day],
					allDay: false,
					...timedEvent,
				});
				continue;
			}
			if (BULLET.test(line) || parseWorkoutDescription(line)) {
				workoutLines.push(line);
				continue;
			}
			// What follows the last day ("Upcoming Events", a signature) is not
			// part of the week.
			if (index === blocks.length - 1) {
				break;
			}
			return undefined;
		}
		if (hasIntensity && !isOff && workoutLines.length === 0) {
			return undefined;
		}
		if (!isOff && workoutLines.length > 0) {
			events.push({
				type: "training",
				title: "Morning ERG",
				days: [day],
				allDay: false,
				workout: {
					description: workoutLines.join("\n"),
					activityType: "erg",
					intensityCategory,
				},
			});
		}
		events.push(...timedEvents);
	}
	if (events.length === 0) {
		return undefined;
	}
	return events;
}

function findHeaderDay({
	header,
	startDate,
}: {
	header: RegExpMatchArray;
	startDate: string;
}): string | undefined {
	const [, weekday, month, day] = header;
	if (!month || !day) {
		return weekday;
	}
	// The year that puts the date nearest the start, so a week pasted in late
	// December for early January lands in the new year.
	const start = DateTime.fromISO(startDate);
	const [nearest] = [-1, 0, 1]
		.map((offset) =>
			DateTime.fromObject({
				year: start.year + offset,
				month: MONTHS.indexOf(month.toLowerCase()) + 1,
				day: Number(day),
			}),
		)
		.filter((date) => date.isValid)
		.sort(
			(a, b) =>
				Math.abs(a.diff(start).toMillis()) - Math.abs(b.diff(start).toMillis()),
		);
	return nearest?.toISODate() ?? undefined;
}

function findTimedEvent(
	line: string,
): { title: string; startTime: string } | undefined {
	const match = line.match(TIMED_LINE);
	if (!match) {
		return undefined;
	}
	const [, hour, minute = "00", meridiem, title] = match;
	const time = DateTime.fromFormat(`${hour}:${minute} ${meridiem}m`, "h:mm a", {
		locale: "en",
	});
	if (!time.isValid) {
		return undefined;
	}
	return { title, startTime: time.toFormat("HH:mm") };
}
