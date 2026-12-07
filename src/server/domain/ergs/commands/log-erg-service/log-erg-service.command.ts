import type { AdminContext } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import type { LogErgService } from "@/schemas";

export async function logErgServiceCommand(
	input: LogErgService,
	{
		db,
		athlete,
	}: {
		db: {
			erg: Pick<AdminContext["db"]["erg"], "findUnique">;
			erg_log_entry: Pick<AdminContext["db"]["erg_log_entry"], "create">;
		};
		athlete: { id: string } | null;
	},
): Promise<boolean> {
	const erg = await db.erg.findUnique({
		where: { id: input.ergId },
		select: { id: true },
	});
	if (!erg) {
		throw new DomainError("NOT_FOUND", "Erg not found");
	}

	await db.erg_log_entry.create({
		data: {
			ergId: input.ergId,
			kind: "service",
			date: new Date(input.date),
			serviceType: input.serviceType,
			meters: input.meters,
			note: input.note,
			costCents: input.cost && Math.round(input.cost * 100),
			loggedById: athlete?.id,
		},
	});
	return true;
}
