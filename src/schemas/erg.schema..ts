import { z } from "zod";

export const ErgServiceTypes = [
	"cleaned",
	"chainOiled",
	"partsReplaced",
	"repaired",
	"inspected",
	"other",
] as const;
export type ErgServiceType = (typeof ErgServiceTypes)[number];

const ergFieldsSchema = z.object({
	name: z.string().min(1, { message: "Name is required" }),
	manufacturer: z.literal("concept2"),
	firmwareVersion: z.string().optional(),
	hardwareVersion: z.string().optional(),
	serialNumber: z.string().optional(),
	dataCode: z.string().optional(),
	ownership: z.enum(["club", "personal"]),
	ownerId: z.string().nullable(),
});

export const createErgSchema = ergFieldsSchema.transform(
	onlyPersonalErgsHaveAnOwner,
);

export type CreateErg = z.infer<typeof createErgSchema>;

export const updateErgSchema = ergFieldsSchema
	.extend({ id: z.string() })
	.transform(onlyPersonalErgsHaveAnOwner);

export type UpdateErg = z.infer<typeof updateErgSchema>;

export const getErgByIdInputSchema = z.object({ id: z.string() });
export type GetErgByIdInput = z.infer<typeof getErgByIdInputSchema>;

export const deleteErgInputSchema = z.object({ id: z.string() });
export type DeleteErgInput = z.infer<typeof deleteErgInputSchema>;

export const markErgSchema = z.object({ id: z.string() });
export type MarkErg = z.infer<typeof markErgSchema>;

const logNoteSchema = z
	.string()
	.trim()
	.transform((note) => note || undefined)
	.optional();

export const logErgMetersSchema = z.object({
	ergId: z.string(),
	date: z.iso.date({ message: "Date is required" }),
	meters: z.coerce
		.number({ message: "Enter the meters shown on the monitor" })
		.int({ message: "Enter whole meters" })
		.positive({ message: "Enter the meters shown on the monitor" }),
	note: logNoteSchema,
});
export type LogErgMeters = z.infer<typeof logErgMetersSchema>;

export const logErgServiceSchema = z.object({
	ergId: z.string(),
	date: z.iso.date({ message: "Date is required" }),
	serviceType: z.enum(ErgServiceTypes, {
		message: "Choose what was done",
	}),
	meters: z.preprocess((meters) => {
		if (meters === "" || meters === null) return undefined;
		return meters;
	}, z.coerce
		.number()
		.int({ message: "Enter whole meters" })
		.positive({ message: "Enter the meters shown on the monitor" })
		.optional()),
	note: logNoteSchema,
	cost: z.preprocess((dollars) => {
		if (dollars === "" || dollars === null) return undefined;
		return dollars;
	}, z.coerce
		.number({ message: "Enter the cost in dollars" })
		.nonnegative({ message: "Enter the cost in dollars" })
		.optional()),
});
export type LogErgService = z.infer<typeof logErgServiceSchema>;

function onlyPersonalErgsHaveAnOwner<T extends z.infer<typeof ergFieldsSchema>>(
	erg: T,
	ctx: z.RefinementCtx<T>,
): T {
	if (erg.ownership !== "personal") return { ...erg, ownerId: null };
	if (!erg.ownerId) {
		ctx.addIssue({
			code: "custom",
			message: "Choose who owns this erg",
			path: ["ownerId"],
		});
		return z.NEVER;
	}
	return erg;
}
