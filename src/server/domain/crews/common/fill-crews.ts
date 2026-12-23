import type { RowingRigging, RowingSide } from "@/schemas";
import { COX_SEAT, listSeats, seatSide } from "./seating";

export type Rower = {
	athleteId: string;
	isExperienced: boolean;
	side: RowingSide;
	rigging: RowingRigging;
	willingToCox: boolean;
	rowWith: string[];
	avoid: string[];
};

export type BoatToFill = {
	crewBoatId: string;
	seatCount: number;
	rigging: string;
	hasCox: boolean;
	lockedSeats: { seat: number; rower: Rower | null }[];
};

export type TimesRowedTogether = {
	athleteIds: [string, string];
	times: number;
};

export type SeatAssignment = {
	crewBoatId: string;
	seat: number;
	athleteId: string;
};

type Crew = {
	boat: BoatToFill;
	order: number;
	members: Map<number, Rower>;
	openSeats: number[];
	strokeSeat: number | null;
};

// Times two rowers have been out together, keyed by their pair.
type Familiarity = Map<string, number>;

const RIGGING_MATCH = 2;
const SIDE_MATCH = 2;
const ROW_WITH = 3;
const AVOID = -10;
const MAX_SWAP_ROUNDS = 50;
const MIN_GAIN = 1e-9;

/**
 * Seats the Going rowers in the unlocked seats of a session's boats. Locked
 * seats stay as they are. Returns only who sits where.
 */
export function fillCrews({
	boats,
	rowers,
	timesRowedTogether,
}: {
	boats: BoatToFill[];
	rowers: Rower[];
	timesRowedTogether: TimesRowedTogether[];
}): { seats: SeatAssignment[]; notInBoat: string[] } {
	const familiarity: Familiarity = new Map();
	for (const { athleteIds, times } of timesRowedTogether) {
		const key = [...athleteIds].sort().join("|");
		familiarity.set(key, (familiarity.get(key) ?? 0) + times);
	}
	const lockedIds = new Set(
		boats.flatMap(({ lockedSeats }) =>
			lockedSeats.flatMap(({ rower }) => (rower ? [rower.athleteId] : [])),
		),
	);
	const pool = rowers
		.filter(({ athleteId }) => !lockedIds.has(athleteId))
		.sort((a, b) => {
			if (a.athleteId < b.athleteId) return -1;
			if (a.athleteId > b.athleteId) return 1;
			return 0;
		});
	const crews = boats.map((boat, order): Crew => {
		const locked = new Set(boat.lockedSeats.map(({ seat }) => seat));
		return {
			boat,
			order,
			members: new Map(
				boat.lockedSeats.flatMap(({ seat, rower }): [number, Rower][] =>
					rower ? [[seat, rower]] : [],
				),
			),
			openSeats: listSeats(boat)
				.filter((seat) => !locked.has(seat))
				.sort((a, b) => b - a),
			strokeSeat: null,
		};
	});

	let unseated = pool.length;
	const crewsInUse = crews.filter((crew) => {
		if (unseated <= 0) return false;
		unseated -= crew.openSeats.length;
		return true;
	});

	const take = (rower: Rower) => {
		pool.splice(pool.indexOf(rower), 1);
	};

	for (const crew of [...crewsInUse].sort(
		(a, b) => b.boat.seatCount - a.boat.seatCount || a.order - b.order,
	)) {
		const seat = crew.openSeats.find((open) => open !== COX_SEAT);
		const hasExperienced = [...crew.members.values()].some(
			(member) => member.isExperienced,
		);
		if (seat === undefined || hasExperienced) continue;
		const experienced = pool.filter((rower) => rower.isExperienced);
		const rower =
			pickBest({
				candidates: experienced.filter((candidate) => !candidate.willingToCox),
				crew,
				seat,
				familiarity,
			}) ?? pickBest({ candidates: experienced, crew, seat, familiarity });
		if (!rower) break;
		crew.members.set(seat, rower);
		crew.strokeSeat = seat;
		take(rower);
	}

	for (const crew of crewsInUse) {
		if (!crew.openSeats.includes(COX_SEAT)) continue;
		const willing = pool.filter((rower) => rower.willingToCox);
		const cox =
			pickBest({
				candidates: willing.filter((candidate) => !candidate.isExperienced),
				crew,
				seat: COX_SEAT,
				familiarity,
			}) ??
			pickBest({ candidates: willing, crew, seat: COX_SEAT, familiarity });
		if (!cox) continue;
		crew.members.set(COX_SEAT, cox);
		take(cox);
	}

	for (const crew of crewsInUse) {
		for (const seat of crew.openSeats) {
			if (seat === COX_SEAT || crew.members.has(seat)) continue;
			const rower = pickBest({ candidates: pool, crew, seat, familiarity });
			if (!rower) break;
			crew.members.set(seat, rower);
			take(rower);
		}
	}

	swapUntilSettled({ crews: crewsInUse, familiarity });

	return {
		seats: crews.flatMap((crew) =>
			crew.openSeats.flatMap((seat) => {
				const rower = crew.members.get(seat);
				if (!rower) return [];
				return [
					{
						crewBoatId: crew.boat.crewBoatId,
						seat,
						athleteId: rower.athleteId,
					},
				];
			}),
		),
		notInBoat: pool.map(({ athleteId }) => athleteId),
	};
}

function pickBest({
	candidates,
	crew,
	seat,
	familiarity,
}: {
	candidates: Rower[];
	crew: Crew;
	seat: number;
	familiarity: Familiarity;
}) {
	let best: Rower | null = null;
	let bestScore = Number.NEGATIVE_INFINITY;
	for (const rower of candidates) {
		const score =
			seatFit({ rower, rigging: crew.boat.rigging, seat }) +
			[...crew.members.entries()]
				.filter(([memberSeat]) => memberSeat !== seat)
				.reduce(
					(sum, [, member]) =>
						sum + pairFit({ a: rower, b: member, familiarity }),
					0,
				);
		if (score > bestScore) {
			best = rower;
			bestScore = score;
		}
	}
	return best;
}

// Trades rowers between unlocked rowing seats, in a fixed order, while a trade
// raises the total score. The experienced rower placed in stroke stays there.
function swapUntilSettled({
	crews,
	familiarity,
}: {
	crews: Crew[];
	familiarity: Familiarity;
}) {
	const places = crews.flatMap((crew) =>
		crew.openSeats
			.filter(
				(seat) =>
					seat !== COX_SEAT &&
					seat !== crew.strokeSeat &&
					crew.members.has(seat),
			)
			.map((seat) => ({ crew, seat })),
	);
	for (let round = 0; round < MAX_SWAP_ROUNDS; round++) {
		let best: { i: number; j: number; gain: number } | null = null;
		for (let i = 0; i < places.length; i++) {
			for (let j = i + 1; j < places.length; j++) {
				const gain = swapGain({ a: places[i], b: places[j], familiarity });
				if (gain > MIN_GAIN && (!best || gain > best.gain)) {
					best = { i, j, gain };
				}
			}
		}
		if (!best) return;
		swap({ a: places[best.i], b: places[best.j] });
	}
}

function swapGain({
	a,
	b,
	familiarity,
}: {
	a: { crew: Crew; seat: number };
	b: { crew: Crew; seat: number };
	familiarity: Familiarity;
}) {
	const touched = [...new Set([a.crew, b.crew])];
	const before = touched.map((crew) => crewScore({ crew, familiarity }));
	swap({ a, b });
	const gain = touched.reduce(
		(sum, crew, index) =>
			sum + crewScore({ crew, familiarity }) - before[index],
		0,
	);
	swap({ a, b });
	return gain;
}

function swap({
	a,
	b,
}: {
	a: { crew: Crew; seat: number };
	b: { crew: Crew; seat: number };
}) {
	const rowerA = a.crew.members.get(a.seat);
	const rowerB = b.crew.members.get(b.seat);
	if (!rowerA || !rowerB) return;
	a.crew.members.set(a.seat, rowerB);
	b.crew.members.set(b.seat, rowerA);
}

function crewScore({
	crew,
	familiarity,
}: {
	crew: Crew;
	familiarity: Familiarity;
}) {
	const members = [...crew.members.entries()];
	let score = 0;
	for (let i = 0; i < members.length; i++) {
		const [seat, rower] = members[i];
		score += seatFit({ rower, rigging: crew.boat.rigging, seat });
		for (let j = i + 1; j < members.length; j++) {
			score += pairFit({ a: rower, b: members[j][1], familiarity });
		}
	}
	return score;
}

function seatFit({
	rower,
	rigging,
	seat,
}: {
	rower: Rower;
	rigging: string;
	seat: number;
}) {
	if (seat === COX_SEAT) return 0;
	let fit = 0;
	if (rower.rigging === rigging) fit += RIGGING_MATCH;
	if (rower.side === seatSide({ seat, rigging })) fit += SIDE_MATCH;
	return fit;
}

function pairFit({
	a,
	b,
	familiarity,
}: {
	a: Rower;
	b: Rower;
	familiarity: Familiarity;
}) {
	let fit = Math.log1p(
		familiarity.get([a.athleteId, b.athleteId].sort().join("|")) ?? 0,
	);
	for (const [rower, other] of [
		[a, b],
		[b, a],
	]) {
		if (rower.rowWith.includes(other.athleteId)) fit += ROW_WITH;
		if (rower.avoid.includes(other.athleteId)) fit += AVOID;
	}
	return fit;
}
