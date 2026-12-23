import { describe, expect, it } from "vitest";
import { type BoatToFill, fillCrews, type Rower } from "./fill-crews";

describe("fillCrews", () => {
	it("puts one experienced rower in stroke of each boat, biggest boat first", () => {
		const { seats } = fillCrews({
			boats: [quad("quad"), eight("eight")],
			rowers: [
				rower({ athleteId: "a_new" }),
				rower({ athleteId: "b_new" }),
				rower({ athleteId: "c_new" }),
				rower({ athleteId: "y_exp", isExperienced: true }),
				rower({ athleteId: "z_exp", isExperienced: true }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "y_exp" })).toEqual({
			crewBoatId: "eight",
			seat: 8,
		});
		expect(seatOf({ seats, athleteId: "z_exp" })).toEqual({
			crewBoatId: "quad",
			seat: 4,
		});
	});

	it("gives the only experienced rower to the bigger boat", () => {
		const { seats } = fillCrews({
			boats: [quad("quad"), eight("eight")],
			rowers: [
				...Array.from({ length: 12 }, (_, index) =>
					rower({ athleteId: `r${index + 10}` }),
				),
				rower({ athleteId: "z_exp", isExperienced: true }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "z_exp" })).toEqual({
			crewBoatId: "eight",
			seat: 8,
		});
	});

	it("keeps the experienced rower in stroke when a swap would score higher", () => {
		const { seats } = fillCrews({
			boats: [boat({ crewBoatId: "four", seatCount: 4, rigging: "sweep" })],
			rowers: [
				rower({ athleteId: "a", side: "port" }),
				rower({ athleteId: "b" }),
				rower({ athleteId: "c" }),
				rower({ athleteId: "z_exp", isExperienced: true, side: "starboard" }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "z_exp" })).toEqual({
			crewBoatId: "four",
			seat: 4,
		});
	});

	it("puts someone willing to cox in the cox seat, sparing the experienced rower", () => {
		const { seats } = fillCrews({
			boats: [eight("eight")],
			rowers: [
				...nineRowers(),
				rower({
					athleteId: "a_exp_cox",
					isExperienced: true,
					willingToCox: true,
				}),
				rower({ athleteId: "z_cox", willingToCox: true }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "z_cox" })).toEqual({
			crewBoatId: "eight",
			seat: 0,
		});
		expect(seatOf({ seats, athleteId: "a_exp_cox" })).toEqual({
			crewBoatId: "eight",
			seat: 8,
		});
	});

	it("leaves the cox seat empty when nobody is willing to cox", () => {
		const { seats, notInBoat } = fillCrews({
			boats: [eight("eight")],
			rowers: nineRowers(),
			timesRowedTogether: [],
		});

		expect(seats.map(({ seat }) => seat).sort()).toEqual([
			1, 2, 3, 4, 5, 6, 7, 8,
		]);
		expect(notInBoat).toHaveLength(1);
	});

	it("seats sweep rowers on their side: even seats port, odd seats starboard", () => {
		const { seats } = fillCrews({
			boats: [boat({ crewBoatId: "four", seatCount: 4, rigging: "sweep" })],
			rowers: [
				rower({ athleteId: "a", side: "starboard" }),
				rower({ athleteId: "b", side: "starboard" }),
				rower({ athleteId: "c", side: "port" }),
				rower({ athleteId: "d", side: "port" }),
			],
			timesRowedTogether: [],
		});

		expect([
			seatOf({ seats, athleteId: "c" })?.seat,
			seatOf({ seats, athleteId: "d" })?.seat,
		]).toEqual(expect.arrayContaining([2, 4]));
		expect([
			seatOf({ seats, athleteId: "a" })?.seat,
			seatOf({ seats, athleteId: "b" })?.seat,
		]).toEqual(expect.arrayContaining([1, 3]));
	});

	it("puts someone in the same boat as a person they asked to row with", () => {
		const { seats } = fillCrews({
			boats: [double({ crewBoatId: "one" }), double({ crewBoatId: "two" })],
			rowers: [
				rower({ athleteId: "a", rowWith: ["d"] }),
				rower({ athleteId: "b" }),
				rower({ athleteId: "c" }),
				rower({ athleteId: "d" }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "d" })?.crewBoatId).toBe(
			seatOf({ seats, athleteId: "a" })?.crewBoatId,
		);
	});

	it("keeps someone out of a boat with a person they'd rather not row with", () => {
		const { seats } = fillCrews({
			boats: [double({ crewBoatId: "one" }), double({ crewBoatId: "two" })],
			rowers: [
				rower({ athleteId: "a", avoid: ["b"] }),
				rower({ athleteId: "b" }),
				rower({ athleteId: "c" }),
				rower({ athleteId: "d" }),
			],
			timesRowedTogether: [],
		});

		expect(seatOf({ seats, athleteId: "b" })?.crewBoatId).not.toBe(
			seatOf({ seats, athleteId: "a" })?.crewBoatId,
		);
	});

	it("keeps people who have rowed together in the same boat", () => {
		const { seats } = fillCrews({
			boats: [double({ crewBoatId: "one" }), double({ crewBoatId: "two" })],
			rowers: [
				rower({ athleteId: "a" }),
				rower({ athleteId: "b" }),
				rower({ athleteId: "c" }),
				rower({ athleteId: "d" }),
			],
			timesRowedTogether: [
				{ athleteIds: ["d", "a"], times: 3 },
				{ athleteIds: ["b", "c"], times: 1 },
			],
		});

		expect(seatOf({ seats, athleteId: "d" })?.crewBoatId).toBe(
			seatOf({ seats, athleteId: "a" })?.crewBoatId,
		);
		expect(seatOf({ seats, athleteId: "c" })?.crewBoatId).toBe(
			seatOf({ seats, athleteId: "b" })?.crewBoatId,
		);
	});

	it("leaves locked seats as they are and doesn't seat their rower twice", () => {
		const locked = rower({ athleteId: "a" });
		const { seats } = fillCrews({
			boats: [
				double({
					crewBoatId: "one",
					lockedSeats: [{ seat: 2, rower: locked }],
				}),
				double({ crewBoatId: "two", lockedSeats: [{ seat: 1, rower: null }] }),
			],
			rowers: [
				locked,
				rower({ athleteId: "b" }),
				rower({ athleteId: "c" }),
				rower({ athleteId: "d" }),
			],
			timesRowedTogether: [],
		});

		expect(seats).not.toContainEqual(
			expect.objectContaining({ crewBoatId: "one", seat: 2 }),
		);
		expect(seats).not.toContainEqual(
			expect.objectContaining({ crewBoatId: "two", seat: 1 }),
		);
		expect(seatOf({ seats, athleteId: "a" })).toBeUndefined();
		expect(seats).toHaveLength(2);
	});

	it("lists whoever doesn't fit as not in a boat", () => {
		const { seats, notInBoat } = fillCrews({
			boats: [quad("quad")],
			rowers: ["a", "b", "c", "d", "e"].map((id) => rower({ athleteId: id })),
			timesRowedTogether: [],
		});

		expect(seats).toHaveLength(4);
		expect(notInBoat).toHaveLength(1);
	});

	it("fills boats in the coach's order when there are too few rowers", () => {
		const { seats, notInBoat } = fillCrews({
			boats: [quad("quad"), double({ crewBoatId: "double" })],
			rowers: [
				rower({ athleteId: "a" }),
				rower({ athleteId: "b" }),
				rower({ athleteId: "c", isExperienced: true }),
			],
			timesRowedTogether: [],
		});

		expect(seats.every(({ crewBoatId }) => crewBoatId === "quad")).toBe(true);
		expect(seats).toHaveLength(3);
		expect(notInBoat).toEqual([]);
	});

	it("gives the same crews whatever order the rowers come in", () => {
		const rowers = [
			rower({ athleteId: "a", side: "port", rowWith: ["f"] }),
			rower({ athleteId: "b", isExperienced: true }),
			rower({ athleteId: "c", avoid: ["a"] }),
			rower({ athleteId: "d", side: "starboard" }),
			rower({ athleteId: "e", rigging: "sweep", willingToCox: true }),
			rower({ athleteId: "f", isExperienced: true }),
			rower({ athleteId: "g" }),
		];
		const fill = (order: Rower[]) =>
			fillCrews({
				boats: [
					boat({ crewBoatId: "four", seatCount: 4, rigging: "sweep" }),
					double({ crewBoatId: "two" }),
				],
				rowers: order,
				timesRowedTogether: [{ athleteIds: ["d", "g"], times: 2 }],
			});

		expect(fill([...rowers].reverse())).toEqual(fill(rowers));
	});
});

function rower({
	athleteId,
	...overrides
}: Partial<Rower> & { athleteId: string }): Rower {
	return {
		athleteId,
		isExperienced: false,
		side: "either",
		rigging: "either",
		willingToCox: false,
		rowWith: [],
		avoid: [],
		...overrides,
	};
}

function boat({
	crewBoatId,
	...overrides
}: Partial<BoatToFill> & { crewBoatId: string }): BoatToFill {
	return {
		crewBoatId,
		seatCount: 1,
		rigging: "sculling",
		hasCox: false,
		lockedSeats: [],
		...overrides,
	};
}

function double(boatToFill: Partial<BoatToFill> & { crewBoatId: string }) {
	return boat({ seatCount: 2, ...boatToFill });
}

function quad(crewBoatId: string) {
	return boat({ crewBoatId, seatCount: 4 });
}

function eight(crewBoatId: string) {
	return boat({ crewBoatId, seatCount: 8, rigging: "sweep", hasCox: true });
}

function nineRowers() {
	return Array.from({ length: 9 }, (_, index) =>
		rower({ athleteId: `r${index + 10}` }),
	);
}

function seatOf({
	seats,
	athleteId,
}: {
	seats: { crewBoatId: string; seat: number; athleteId: string }[];
	athleteId: string;
}) {
	const found = seats.find((seat) => seat.athleteId === athleteId);
	if (!found) return undefined;
	return { crewBoatId: found.crewBoatId, seat: found.seat };
}
