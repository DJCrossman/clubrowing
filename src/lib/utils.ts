import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Tell tailwind-merge about the control sizes in globals.css, so a caller's own h-* or size-* still wins over h-control.
const twMerge = extendTailwindMerge({
	extend: { theme: { spacing: ["control", "control-sm"] } },
});

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}
