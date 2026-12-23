const SCULLING_NAMES: Record<number, string> = {
	1: "Single",
	2: "Double",
	4: "Quad",
};

const SWEEP_NAMES: Record<number, string> = {
	2: "Pair",
	4: "Four",
	8: "Eight",
};

// A boat's class as rowers write it: 8+ (a coxed eight), 4x (a quad), 2- (a pair).
export function boatClass({
	seatCount,
	rigging,
	hasCox,
}: {
	seatCount: number;
	rigging: string;
	hasCox: boolean;
}) {
	if (rigging === "sweep" && hasCox) {
		return {
			code: `${seatCount}+`,
			description: `Sweep · ${seatCount} + cox`,
		};
	}
	if (rigging === "sweep") {
		return {
			code: `${seatCount}-`,
			description: `Sweep · ${SWEEP_NAMES[seatCount] ?? `${seatCount} seats`}`,
		};
	}
	return {
		code: `${seatCount}x`,
		description: `Sculling · ${SCULLING_NAMES[seatCount] ?? `${seatCount} seats`}`,
	};
}

// Seats count from the bow: seat 1 is bow, the last is stroke, 0 is the cox.
export function seatName({
	seat,
	seatCount,
}: {
	seat: number;
	seatCount: number;
}) {
	if (seat === 0) return "Cox";
	if (seat === seatCount) return "Stroke";
	if (seat === 1) return "Bow";
	return `Seat ${seat}`;
}
