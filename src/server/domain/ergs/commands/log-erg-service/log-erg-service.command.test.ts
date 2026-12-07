import { describe, expect, it, vi } from "vitest";
import type { LogErgService } from "@/schemas";
import { logErgServiceCommand } from "./log-erg-service.command";

const service: LogErgService = {
	ergId: "erg_1",
	date: "2026-08-18",
	serviceType: "partsReplaced",
	meters: 4287500,
	note: "Seat rollers replaced",
	cost: 64,
};

describe("logErgServiceCommand", () => {
	it("records the service with the admin who logged it", async () => {
		const { context, create } = createContext();

		await expect(logErgServiceCommand(service, context)).resolves.toBe(true);

		expect(create).toHaveBeenCalledWith({
			data: {
				ergId: "erg_1",
				kind: "service",
				date: new Date("2026-08-18"),
				serviceType: "partsReplaced",
				meters: 4287500,
				note: "Seat rollers replaced",
				costCents: 6400,
				loggedById: "ath_admin",
			},
		});
	});

	it("answers not found for an erg that doesn't exist", async () => {
		const { context, create } = createContext({ erg: null });

		await expect(logErgServiceCommand(service, context)).rejects.toMatchObject({
			code: "NOT_FOUND",
		});
		expect(create).not.toHaveBeenCalled();
	});
});

function createContext({
	erg = { id: "erg_1" },
}: {
	erg?: { id: string } | null;
} = {}) {
	const create = vi.fn().mockResolvedValue({});
	const context = {
		athlete: { id: "ath_admin" },
		db: {
			erg: { findUnique: vi.fn().mockResolvedValue(erg) },
			erg_log_entry: { create },
		},
	};
	return { context, create };
}
