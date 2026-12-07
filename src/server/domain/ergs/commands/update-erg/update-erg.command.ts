import type { Context } from "@/domain/common/context";
import { ergTotalDistances } from "@/domain/ergs/common/erg-total-distances";
import { ergInclude, mapToErgDto } from "@/domain/ergs/common/map-to-erg-dto";
import type { UpdateErg } from "@/schemas";

export async function updateErgCommand(input: UpdateErg, { db }: Context) {
	const erg = await db.erg.update({
		where: { id: input.id },
		data: {
			name: input.name,
			manufacturer: input.manufacturer,
			firmwareVersion: input.firmwareVersion,
			hardwareVersion: input.hardwareVersion,
			serialNumber: input.serialNumber,
			dataCode: input.dataCode,
			ownership: input.ownership,
			ownerId: input.ownerId,
		},
		include: ergInclude,
	});

	const totalDistances = await ergTotalDistances({ db, ergIds: [erg.id] });

	return mapToErgDto({ erg, meters: totalDistances.get(erg.id) ?? 0 });
}
