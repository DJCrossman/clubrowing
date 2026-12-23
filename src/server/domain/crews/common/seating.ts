export const COX_SEAT = 0;

export type SeatSide = "port" | "starboard";

// Seats in the order a crew list reads: bow (1) to stroke, then the cox.
export function listSeats({
	seatCount,
	hasCox,
}: {
	seatCount: number;
	hasCox: boolean;
}): number[] {
	const seats = Array.from({ length: seatCount }, (_, index) => index + 1);
	if (hasCox) return [...seats, COX_SEAT];
	return seats;
}

// Only eights carry a cox.
export function hasCoxSeat(seats: string) {
	return seats === "8";
}

// The usual sweep rig: odd seats starboard, even seats port, so stroke rows port.
export function seatSide({
	seat,
	rigging,
}: {
	seat: number;
	rigging: string;
}): SeatSide | null {
	if (rigging !== "sweep" || seat === COX_SEAT) return null;
	if (seat % 2 === 0) return "port";
	return "starboard";
}

// Two full seasons with the club: joined in a year at least two before this one.
export function isExperiencedRower({
	dateJoined,
	now,
}: {
	dateJoined: Date | null;
	now: Date;
}) {
	if (!dateJoined) return false;
	return dateJoined.getUTCFullYear() <= now.getUTCFullYear() - 2;
}
