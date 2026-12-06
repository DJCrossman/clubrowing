"use client";
import type { IntensityCategory } from "@/schemas";

export const intensityColorMap = {
	C1: "bg-intensity-100/20 text-white",
	C2: "bg-intensity-200/20 text-white",
	C3: "bg-intensity-300/20 text-foreground",
	C4: "bg-intensity-400/20 text-foreground",
	C5: "bg-intensity-500/20 text-foreground",
	C6: "bg-intensity-600/20 text-foreground",
} satisfies Record<IntensityCategory, string>;

export const intensityActiveSelectorMap = {
	C1: "data-pressed:bg-intensity-100/20 data-pressed:text-white data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
	C2: "data-pressed:bg-intensity-200/20 data-pressed:text-white data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
	C3: "data-pressed:bg-intensity-300/20 data-pressed:text-foreground data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
	C4: "data-pressed:bg-intensity-400/20 data-pressed:text-foreground data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
	C5: "data-pressed:bg-intensity-500/20 data-pressed:text-foreground data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
	C6: "data-pressed:bg-intensity-600/20 data-pressed:text-foreground data-pressed:inset-ring-2 data-pressed:inset-ring-primary",
} satisfies Record<IntensityCategory, string>;
