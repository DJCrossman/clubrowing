import type { Boat } from "@/lib/trpc/types";

export const formatSeatCode = ({
	seats,
	rigging,
}: Pick<Boat, "seats" | "rigging">) => {
	if (rigging === "sculling") return `${seats}x`;
	return seats === "2" ? "2-" : `${seats}+`;
};
