import type { AdminContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import type { LogErgMeters } from "@/schemas";

export async function logErgMetersCommand(
	input: LogErgMeters,
	{
		db,
		athlete,
	}: {
		db: {
			erg: Pick<AdminContext["db"]["erg"], "findUnique">;
			erg_log_entry: Pick<
				AdminContext["db"]["erg_log_entry"],
				"aggregate" | "create"
			>;
		};
		athlete: { id: string } | null;
	},
): Promise<boolean> {
	const date = new Date(input.date);
	const [erg, highestEarlierReading, lowestLaterReading] = await Promise.all([
		db.erg.findUnique({ where: { id: input.ergId }, select: { id: true } }),
		db.erg_log_entry.aggregate({
			where: { ergId: input.ergId, kind: "meters", date: { lte: date } },
			_max: { meters: true },
		}),
		db.erg_log_entry.aggregate({
			where: { ergId: input.ergId, kind: "meters", date: { gt: date } },
			_min: { meters: true },
		}),
	]);
	if (!erg) {
		throw new DomainError("NOT_FOUND", "Erg not found");
	}

	// The monitor's lifetime meters only ever go up.
	const minimum = highestEarlierReading._max.meters ?? 0;
	if (input.meters < minimum) {
		throw new DomainError(
			"BAD_REQUEST",
			`Enter a reading of at least ${minimum.toLocaleString("en-US")} m.`,
		);
	}
	const maximum = lowestLaterReading._min.meters;
	if (maximum != null && input.meters > maximum) {
		throw new DomainError(
			"BAD_REQUEST",
			`Enter a reading of at most ${maximum.toLocaleString("en-US")} m.`,
		);
	}

	await db.erg_log_entry.create({
		data: {
			ergId: input.ergId,
			kind: "meters",
			date,
			meters: input.meters,
			note: input.note,
			loggedById: athlete?.id,
		},
	});
	return true;
}
