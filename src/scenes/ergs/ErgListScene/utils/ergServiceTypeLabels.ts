import type { ErgServiceType } from "@/schemas";

export const ergServiceTypeLabels = {
	cleaned: "Cleaned",
	chainOiled: "Chain oiled",
	partsReplaced: "Parts replaced",
	repaired: "Repaired",
	inspected: "Inspected",
	other: "Other",
} satisfies Record<ErgServiceType, string>;
