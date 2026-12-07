import type { z } from "zod";
import type { ViewerContext } from "@/domain/common/context";
import { ergTotalDistances } from "@/domain/ergs/common/erg-total-distances";
import { ergsVisibleTo } from "@/domain/ergs/common/ergs-visible-to";
import { ergInclude, mapToErgDto } from "@/domain/ergs/common/map-to-erg-dto";
import { paginate } from "@/lib/pagination";
import { withPagination } from "@/schemas";

export const getErgsInputSchema = withPagination({
	columns: ["name", "manufacturer", "serialNumber", "firmwareVersion"] as const,
});
export type GetErgsInput = z.infer<typeof getErgsInputSchema>;

export async function getErgsQuery(
	input: GetErgsInput,
	{ db, user, athlete }: ViewerContext,
) {
	const { page, pageSize = 20, sortBy, order } = input;

	const [ergs, totalCount] = await Promise.all([
		db.erg.findMany({
			where: ergsVisibleTo({ user, athlete }),
			include: ergInclude,
			orderBy: { [sortBy ?? "id"]: order ?? "asc" },
			take: pageSize,
			skip: ((page ?? 1) - 1) * pageSize,
		}),
		db.erg.count({ where: ergsVisibleTo({ user, athlete }) }),
	]);

	const totalDistances = await ergTotalDistances({
		db,
		ergIds: ergs.map((erg) => erg.id),
	});

	const data = ergs.map((erg) =>
		mapToErgDto({ erg, meters: totalDistances.get(erg.id) ?? 0 }),
	);

	return paginate({ data, totalCount, page, pageSize });
}
