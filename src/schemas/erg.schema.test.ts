import { describe, expect, it } from "vitest";
import {
	createErgSchema,
	logErgMetersSchema,
	logErgServiceSchema,
	updateErgSchema,
} from "./erg.schema.";

const erg = { name: "Erg 1", manufacturer: "concept2" } as const;

describe("erg ownership", () => {
	it("asks who owns a personal erg", () => {
		const result = createErgSchema.safeParse({
			...erg,
			ownership: "personal",
			ownerId: null,
		});

		expect(result.error?.issues).toMatchObject([
			{ path: ["ownerId"], message: "Choose who owns this erg" },
		]);
	});

	it("drops the owner from an erg that isn't personal", () => {
		expect(
			updateErgSchema.parse({
				...erg,
				id: "erg_1",
				ownership: "club",
				ownerId: "ath_1",
			}),
		).toMatchObject({ id: "erg_1", ownership: "club", ownerId: null });
	});
});

describe("erg log", () => {
	it("reads the meters typed into the form and drops a blank note", () => {
		expect(
			logErgMetersSchema.parse({
				ergId: "erg_1",
				date: "2026-11-16",
				meters: "4812300",
				note: "  ",
			}),
		).toEqual({ ergId: "erg_1", date: "2026-11-16", meters: 4812300 });
	});

	it("asks for the meters shown on the monitor", () => {
		const result = logErgMetersSchema.safeParse({
			ergId: "erg_1",
			date: "2026-11-16",
			meters: "",
		});

		expect(result.error?.issues).toMatchObject([
			{ path: ["meters"], message: "Enter the meters shown on the monitor" },
		]);
	});

	it("reads a service's cost in dollars and leaves blank meters out", () => {
		expect(
			logErgServiceSchema.parse({
				ergId: "erg_1",
				date: "2026-11-16",
				serviceType: "partsReplaced",
				meters: "",
				note: " Seat rollers replaced ",
				cost: "64.50",
			}),
		).toEqual({
			ergId: "erg_1",
			date: "2026-11-16",
			serviceType: "partsReplaced",
			note: "Seat rollers replaced",
			cost: 64.5,
		});
	});

	it("asks what was done in a service", () => {
		const result = logErgServiceSchema.safeParse({
			ergId: "erg_1",
			date: "2026-11-16",
		});

		expect(result.error?.issues).toMatchObject([
			{ path: ["serviceType"], message: "Choose what was done" },
		]);
	});
});
