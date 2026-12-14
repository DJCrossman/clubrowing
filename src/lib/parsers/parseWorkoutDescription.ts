import type { ParseDescriptionResult } from "@/app/api/v1/workouts/parse-description/route";
import type { CreateWorkoutFragment } from "@/schemas";

interface Measure {
	kind: "time" | "distance";
	amount: number;
}

interface Workout {
	measure: Measure;
	intervalCount: number;
	fragments?: CreateWorkoutFragment[];
}

interface PaceTarget {
	relativeTo: "2K" | "6K";
	relativeSplitMs: number;
}

const FILLER_WORDS =
	/(?:@\s*)?\bmax rate\b|\b(?:erg|row|spin|bike|run|ski)(?:\s*\/\s*(?:erg|row|spin|bike|run|ski))+\b|\b(?:steady state|ss|easy|row|erg|time trial|tt|test|ut2|ut1|warm[ -]?up|c[1-6])\b/g;
const MEASURE = String.raw`(\d+(?:\.\d+)?)\s*(minutes?|mins?|km|k|m|')`;
const PACE = String.raw`@\s*(2k|6k)\s*([+-])\s*(\d+)\s*(?:''|")?`;
const REST = String.raw`(?:w\/|\/|r)\s*\d+(?:\.\d+)?\s*(?:'|minutes?|mins?)(?:\s*(?:(?:active\s+)?(?:rest|recovery)|r))?`;
const MEASURE_ONLY = new RegExp(`^${MEASURE}$`);
const REPEATS = new RegExp(
	String.raw`^(?:(\d+)\s*x\s*)?${MEASURE}(?:\s*${PACE})?(\s*${REST})?$`,
);
const RATE_PIECE = new RegExp(String.raw`^${MEASURE}\s*@\s*r\s*(\d+)$`);
const OPEN_PIECE = new RegExp(String.raw`^${MEASURE}\s+open$`);
const PACED_SET = new RegExp(
	String.raw`^(\d+)\s*x\s*${MEASURE}\s*w\/\s*\d+(?:\.\d+)?\s*'\s*(?:rest|active recovery)$`,
);
const PACE_TARGET =
	/^(?:r\s*(\d+)|open)\s*@?\s*(2k|6k)\s*([+-])\s*(\d+)\s*(?:''|")?$/;
const TRAILING_BRACKET = /\s*\(([^()]*)\)\s*$/;
const BURST_NOTE =
	/\s*w\/\s*\d+\s*stroke bursts?\s+at\s+(?:the\s+)?(\d+\s*'(?:\s*(?:,|,?\s*and)\s*\d+\s*')*)(?:\s*marks?\b)?/;
const UNITLESS_REPEATS = /^(\d+)\s*x\s*(\d+)$/;
const INTENSITY_LINE = /^\s*c[1-6](?:\s*\/\s*c[1-6])?\s*$/gm;
const BULLET = /^\s*[-•]/gm;
// A coach asks for the upper end of a range of times ("70-90'"), so it is the
// one counted.
const TIME_RANGE =
	/\b\d+(?:\.\d+)?[ \t]*-[ \t]*(\d+(?:\.\d+)?[ \t]*(?:minutes?|mins?|'))/g;
// An erg test or warm-up set as a distance or a time ("6k/20 erg test",
// "6k/20' warm-up") counts the distance; written with a unit, "/20'" alone
// would read as rest.
const DISTANCE_OR_TIME =
	/(\d+(?:\.\d+)?\s*(?:km|k|m))\s*\/\s*\d+(?:\.\d+)?(?:\s*(?:minutes?|mins?|'))?(?=\s*(?:erg\s+)?(?:test|warm[ -]?up)\b)/g;
const LEADING_WARM_UP = new RegExp(
	String.raw`^\s*${MEASURE}\s*warm[ -]?up(?:\s+practice)?\s*(?:[,;\n]|followed by\b)`,
);
const LISTED_INTERVAL = new RegExp(String.raw`^${MEASURE}(\s*${REST})?$`);

export function parseWorkoutDescription(
	description: string,
): ParseDescriptionResult | undefined {
	const normalized = description
		.toLowerCase()
		.replace(/\r\n?|[\u2028\u2029]/g, "\n")
		.replace(/[\u200b-\u200d\ufeff]/g, "")
		.replace(/[‘’′]/g, "'")
		.replace(/[“”″]/g, '"')
		.replace(/[‐‑‒–—−]/g, "-")
		.replace(/×/g, "x")
		.replace(INTENSITY_LINE, "")
		.replace(BULLET, "")
		.replace(TIME_RANGE, "$1")
		.replace(DISTANCE_OR_TIME, "$1");
	// A warm-up before the work is not an interval of it; one further on stays
	// ambiguous (see below).
	const warmUp = normalized.match(LEADING_WARM_UP);
	const work =
		warmUp && parseWorkoutDescription(normalized.slice(warmUp[0].length));
	if (work) {
		return work;
	}
	const bracket = normalized.match(TRAILING_BRACKET);
	const targets = bracket ? getPaceTargets(bracket[1]) : undefined;
	// A trailing bracket without numbers is coaching prose, not part of the
	// workout; one with numbers that are not pace targets stays to be judged.
	// A "#3" only names something, like an event of a series.
	const workoutText =
		bracket && (targets || !/(?<![#\d])\d/.test(bracket[1]))
			? normalized.slice(0, bracket.index)
			: normalized;
	const burstMarks = workoutText.match(BURST_NOTE)?.[1];
	const [first, ...pieceSegments] = workoutText
		.replace(BURST_NOTE, "")
		.split(/[,;\n]/)
		.map((segment) =>
			segment.replace(FILLER_WORDS, " ").replace(/\s+/g, " ").trim(),
		)
		.filter(Boolean);
	if (!first) {
		return undefined;
	}
	// Filler beside a session total is ambiguous: in "60', 10' warm up, 4x10'"
	// the warm-up may or may not count as a piece.
	if (pieceSegments.length > 0 && normalized.match(FILLER_WORDS)) {
		return undefined;
	}

	const workout = targets
		? getPacedSets(first, pieceSegments, targets)
		: pieceSegments.length === 0
			? (getRepeatedPieces(first) ?? getBurstMarkedRepeats(first, burstMarks))
			: getSessionPieces(first, pieceSegments);
	if (!workout) {
		return undefined;
	}
	return {
		workoutType: workout.measure.kind,
		...(workout.measure.kind === "time"
			? { elapsedTime: workout.measure.amount }
			: { distance: workout.measure.amount }),
		intervalCount: workout.intervalCount,
		...(workout.fragments && { fragments: workout.fragments }),
	};
}

function getRepeatedPieces(expression: string): Workout | undefined {
	let measure: Measure | undefined;
	let intervalCount = 0;
	let isPaced = false;
	const fragments: CreateWorkoutFragment[] = [];
	// The "+" of a pace target ("@ 2k+12") joins no sets.
	for (const part of expression.split(/(?<!@\s*[26]k\s*)\+/)) {
		const match = part.trim().match(REPEATS);
		if (!match) {
			return undefined;
		}
		const [, count = "1", value, unit, benchmark, sign, seconds, rest] = match;
		const piece = measurePiece(value, unit);
		// Rest only means something between repeats.
		if (!piece || Number(count) === 0 || (rest && Number(count) < 2)) {
			return undefined;
		}
		// "2x20' + 2000m" has no single total.
		if (measure && measure.kind !== piece.kind) {
			return undefined;
		}
		measure = {
			kind: piece.kind,
			amount: (measure?.amount ?? 0) + Number(count) * piece.amount,
		};
		intervalCount += Number(count);
		isPaced ||= benchmark !== undefined;
		for (let repeat = 0; repeat < Number(count); repeat++) {
			fragments.push({
				...(piece.kind === "time"
					? { elapsedTime: piece.amount }
					: { distance: piece.amount }),
				relativeTo: benchmark === "6k" ? "6K" : "2K",
				relativeSplitMs: benchmark ? Number(`${sign}${seconds}`) * 1000 : null,
			});
		}
	}
	return measure && { measure, intervalCount, ...(isPaced && { fragments }) };
}

function measurePiece(value: string, unit: string): Measure | undefined {
	const amount = Number(value);
	if (amount === 0) {
		return undefined;
	}
	if (unit === "'" || unit.startsWith("min")) {
		return { kind: "time", amount: Math.round(amount * 60_000) };
	}
	if (unit === "m") {
		// "60m" is more likely an hour than sixty metres.
		return amount < 100 ? undefined : { kind: "distance", amount };
	}
	return { kind: "distance", amount: Math.round(amount * 1000) };
}

function getSessionPieces(
	totalSegment: string,
	pieceSegments: string[],
): Workout | undefined {
	const totalMatch = totalSegment.match(MEASURE_ONLY);
	const total = totalMatch && measurePiece(totalMatch[1], totalMatch[2]);
	if (!total) {
		return undefined;
	}
	if (pieceSegments.some((segment) => RATE_PIECE.test(segment))) {
		return getRateBreakdown(total, pieceSegments);
	}
	// Only a time opens a session total; "10k, 2x5k" could equally be a
	// warm-up followed by the work.
	if (total.kind !== "time") {
		return undefined;
	}
	const intervalList = getIntervalList({
		first: total,
		laterSegments: pieceSegments,
	});
	if (intervalList) {
		return intervalList;
	}

	let intervalCount = 0;
	let piecesAmount = 0;
	const fragments: CreateWorkoutFragment[] = [];
	for (const segment of pieceSegments) {
		const set = getRepeatedPieces(segment);
		if (!set || set.measure.kind !== "time") {
			return undefined;
		}
		intervalCount += set.intervalCount;
		piecesAmount += set.measure.amount;
		fragments.push(...(set.fragments ?? []));
	}
	// Pieces that outlast the opening number mean it is not a session total.
	if (piecesAmount > total.amount) {
		return undefined;
	}
	// A pace on only some of the sets leaves the others' goals unknown.
	if (fragments.length > 0 && fragments.length !== intervalCount) {
		return undefined;
	}
	return {
		measure: total,
		intervalCount,
		...(fragments.length > 0 && { fragments }),
	};
}

function getRateBreakdown(
	total: Measure,
	pieceSegments: string[],
): Workout | undefined {
	const fragments: CreateWorkoutFragment[] = [];
	let piecesAmount = 0;
	for (const segment of pieceSegments) {
		const match = segment.match(RATE_PIECE);
		const piece = match && measurePiece(match[1], match[2]);
		if (!match || !piece || piece.kind !== total.kind) {
			return undefined;
		}
		piecesAmount += piece.amount;
		fragments.push({
			rate: Number(match[3]),
			...(piece.kind === "time"
				? { elapsedTime: piece.amount }
				: { distance: piece.amount }),
			relativeTo: null,
			relativeSplitMs: null,
		});
	}
	if (piecesAmount !== total.amount) {
		return undefined;
	}
	return { measure: total, intervalCount: fragments.length, fragments };
}

function getPaceTargets(bracket: string): Map<string, PaceTarget> | undefined {
	const targets = new Map<string, PaceTarget>();
	for (const entry of bracket.split(",")) {
		const match = entry.trim().match(PACE_TARGET);
		if (!match) {
			return undefined;
		}
		const [, rate = "open", benchmark, sign, seconds] = match;
		if (targets.has(rate)) {
			return undefined;
		}
		targets.set(rate, {
			relativeTo: benchmark === "6k" ? "6K" : "2K",
			relativeSplitMs: Number(`${sign}${seconds}`) * 1000,
		});
	}
	return targets;
}

function getPacedSets(
	totalSegment: string,
	pieceSegments: string[],
	targets: Map<string, PaceTarget>,
): Workout | undefined {
	const totalMatch = totalSegment.match(MEASURE_ONLY);
	const total = totalMatch && measurePiece(totalMatch[1], totalMatch[2]);
	const [setSegment, ...rateSegments] = pieceSegments;
	const setMatch = setSegment?.match(PACED_SET);
	const set = setMatch && measurePiece(setMatch[2], setMatch[3]);
	if (!total || total.kind !== "time" || !set || set.kind !== "time") {
		return undefined;
	}
	const intervalCount = Number(setMatch[1]);
	if (intervalCount === 0 || intervalCount * set.amount > total.amount) {
		return undefined;
	}

	const fragments: CreateWorkoutFragment[] = [];
	const usedRates = new Set<string>();
	let piecesAmount = 0;
	for (const segment of rateSegments) {
		const rateMatch = segment.match(RATE_PIECE);
		const match = rateMatch ?? segment.match(OPEN_PIECE);
		const piece = match && measurePiece(match[1], match[2]);
		const rate = rateMatch?.[3] ?? "open";
		const target = targets.get(rate);
		if (!piece || piece.kind !== "time" || !target) {
			return undefined;
		}
		usedRates.add(rate);
		piecesAmount += piece.amount;
		fragments.push({
			...(rateMatch ? { rate: Number(rate) } : { isOpen: true }),
			elapsedTime: piece.amount,
			...target,
		});
	}
	if (piecesAmount !== set.amount || usedRates.size !== targets.size) {
		return undefined;
	}
	return { measure: total, intervalCount, fragments };
}

function getBurstMarkedRepeats(
	expression: string,
	burstMarks: string | undefined,
): Workout | undefined {
	const match = expression.match(UNITLESS_REPEATS);
	if (!match || !burstMarks) {
		return undefined;
	}
	const [, count, minutes] = match;
	// Burst marks in minutes that all fall inside the piece say it is minutes too.
	if (
		[...burstMarks.matchAll(/\d+/g)].some(
			([mark]) => Number(mark) >= Number(minutes),
		)
	) {
		return undefined;
	}
	const piece = measurePiece(minutes, "'");
	if (!piece || Number(count) === 0) {
		return undefined;
	}
	return {
		measure: { kind: "time", amount: Number(count) * piece.amount },
		intervalCount: Number(count),
	};
}

function getIntervalList({
	first,
	laterSegments,
}: {
	first: Measure;
	laterSegments: string[];
}): Workout | undefined {
	const fragments: CreateWorkoutFragment[] = [
		{ elapsedTime: first.amount, relativeTo: null, relativeSplitMs: null },
	];
	let laterAmount = 0;
	for (const [index, segment] of laterSegments.entries()) {
		const match = segment.match(LISTED_INTERVAL);
		const interval = match && measurePiece(match[1], match[2]);
		// One rest, after the last interval, is the rest between them all.
		if (
			!match ||
			!interval ||
			interval.kind !== "time" ||
			(match[3] && index < laterSegments.length - 1)
		) {
			return undefined;
		}
		laterAmount += interval.amount;
		fragments.push({
			elapsedTime: interval.amount,
			relativeTo: null,
			relativeSplitMs: null,
		});
	}
	// Times that outlast the first mean it is not a session total but the first
	// of the intervals: "25', 25', 20' w/2' rest".
	if (laterAmount <= first.amount) {
		return undefined;
	}
	return {
		measure: { kind: "time", amount: first.amount + laterAmount },
		intervalCount: fragments.length,
		fragments,
	};
}
