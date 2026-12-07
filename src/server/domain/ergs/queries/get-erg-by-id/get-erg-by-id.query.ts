import { getDisplayName } from "@/domain/chat/common/chat-user-names";
import type { ViewerContext } from "@/domain/common/context";
import { ergTotalDistances } from "@/domain/ergs/common/erg-total-distances";
import { ergsVisibleTo } from "@/domain/ergs/common/ergs-visible-to";
import { ergInclude, mapToErgDto } from "@/domain/ergs/common/map-to-erg-dto";
import type { GetErgByIdInput } from "@/schemas";

export async function getErgByIdQuery(
	input: GetErgByIdInput,
	{ db, user, athlete }: ViewerContext,
) {
	const erg = await db.erg.findFirst({
		where: { id: input.id, ...ergsVisibleTo({ user, athlete }) },
		include: ergInclude,
	});
	if (!erg) return null;

	const [totalDistances, rowedByViewer, logEntries] = await Promise.all([
		ergTotalDistances({ db, ergIds: [erg.id] }),
		athlete &&
			db.activity.findFirst({
				where: { ergId: input.id, athleteId: athlete.id },
				select: { id: true },
			}),
		db.erg_log_entry.findMany({
			where: { ergId: input.id },
			orderBy: [{ date: "desc" }, { createdAt: "desc" }],
			include: {
				loggedBy: {
					select: { firstName: true, nickname: true, lastName: true },
				},
			},
		}),
	]);

	const log = logEntries.map((entry) => ({
		id: entry.id,
		kind: entry.kind,
		date: entry.date.toISOString().slice(0, 10),
		meters: entry.meters,
		serviceType: entry.serviceType,
		note: entry.note,
		costCents: entry.costCents,
		loggedBy: entry.loggedBy && getDisplayName(entry.loggedBy),
	}));
	const lastReading = log.find((entry) => entry.kind === "meters");

	return {
		...mapToErgDto({ erg, meters: totalDistances.get(erg.id) ?? 0 }),
		canMark: erg.ownership === "club" && !!rowedByViewer,
		log,
		lastReading: lastReading && {
			date: lastReading.date,
			meters: lastReading.meters ?? 0,
		},
		sinceLastService: sinceLastService({ log, lastReading }),
	};
}

function sinceLastService({
	log,
	lastReading,
}: {
	log: { kind: string; date: string; meters: number | null }[];
	lastReading: { meters: number | null } | undefined;
}) {
	const lastService = log.find((entry) => entry.kind === "service");
	if (!lastService) return null;

	const metersAtService =
		lastService.meters ??
		log.find(
			(entry) => entry.kind === "meters" && entry.date <= lastService.date,
		)?.meters;
	if (lastReading?.meters == null || metersAtService == null) {
		return { serviceDate: lastService.date, meters: null };
	}
	return {
		serviceDate: lastService.date,
		meters: Math.max(0, lastReading.meters - metersAtService),
	};
}
