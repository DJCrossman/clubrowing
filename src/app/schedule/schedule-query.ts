import { z } from "zod";
import { ScheduleTypeFilters } from "@/schemas";

export const scheduleQuerySchema = z.object({
	week: z.string().optional(),
	type: z.enum(ScheduleTypeFilters).catch("all"),
	group: z.string().optional(),
	eventId: z.string().optional(),
	action: z.literal("create").optional().catch(undefined),
});
