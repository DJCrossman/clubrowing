import { describe, expect, it, vi } from "vitest";
import { logErgMetersCommand } from "./log-erg-meters.command";

const reading = { ergId: "erg_1", date: "2026-11-16", meters: 4812300 };

describe("logErgMetersCommand", () => {
	it("records the reading with the admin who logged it", async () => {
		const { context, create } = createContext({
			highestEarlierReading: 4703600,
		});

		await expect(
			logErgMetersCommand({ ...reading, note: "After the 2K tests" }, context),
		).resolves.toBe(true);

		expect(create).toHaveBeenCalledWith({
			data: {
				ergId: "erg_1",
				kind: "meters",
				date: new Date("2026-11-16"),
				meters: 4812300,
				note: "After the 2K tests",
				loggedById: "ath_admin",
			},
		});
	});

	it("accepts the same reading again on the same day", async () => {
		const { context, create } = createContext({
			highestEarlierReading: 4812300,
		});

		await expect(logErgMetersCommand(reading, context)).resolves.toBe(true);
		expect(create).toHaveBeenCalled();
	});

	it("refuses a reading below one logged on an earlier or the same date", async () => {
		const { context, create } = createContext({
			highestEarlierReading: 4812300,
		});

		await expect(
			logErgMetersCommand({ ...reading, meters: 4812299 }, context),
		).rejects.toMatchObject({
			code: "BAD_REQUEST",
			message: "Enter a reading of at least 4,812,300 m.",
		});
		expect(create).not.toHaveBeenCalled();
	});

	it("compares only with meter readings, not meters logged with a service", async () => {
		const { context, aggregate } = createContext();

		await logErgMetersCommand(reading, context);

		expect(aggregate.mock.calls.map(([{ where }]) => where.kind)).toEqual([
			"meters",
			"meters",
		]);
	});

	it("refuses a back-dated reading above one logged on a later date", async () => {
		const { context, create } = createContext({
			highestEarlierReading: 4703600,
			lowestLaterReading: 4812300,
		});

		await expect(
			logErgMetersCommand({ ...reading, meters: 4812301 }, context),
		).rejects.toMatchObject({
			code: "BAD_REQUEST",
			message: "Enter a reading of at most 4,812,300 m.",
		});
		expect(create).not.toHaveBeenCalled();
	});

	it("answers not found for an erg that doesn't exist", async () => {
		const { context, create } = createContext({ erg: null });

		await expect(logErgMetersCommand(reading, context)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(create).not.toHaveBeenCalled();
	});
});

function createContext({
	erg = { id: "erg_1" },
	highestEarlierReading = null,
	lowestLaterReading = null,
}: {
	erg?: { id: string } | null;
	highestEarlierReading?: number | null;
	lowestLaterReading?: number | null;
} = {}) {
	const create = vi.fn().mockResolvedValue({});
	const aggregate = vi.fn().mockResolvedValue({
		_max: { meters: highestEarlierReading },
		_min: { meters: lowestLaterReading },
	});
	const context = {
		athlete: { id: "ath_admin" },
		db: {
			erg: { findUnique: vi.fn().mockResolvedValue(erg) },
			erg_log_entry: {
				aggregate,
				create,
			},
		},
	};
	return { context, create, aggregate };
}
