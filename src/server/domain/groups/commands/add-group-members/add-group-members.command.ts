import type { Context } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import type { AddGroupMembersInput } from "@/schemas";
import { findGroupOrThrow } from "../../common/find-group-or-throw";

export async function addGroupMembersCommand(
	{ groupId, athleteIds }: AddGroupMembersInput,
	{ db }: Context,
) {
	await findGroupOrThrow(db, groupId);
	if (
		(await db.athlete.count({ where: { id: { in: athleteIds } } })) !==
		athleteIds.length
	) {
		throw new DomainError("NOT_FOUND", "Athlete not found");
	}
	return db.group_member.createMany({
		data: athleteIds.map((athleteId) => ({ groupId, athleteId })),
		skipDuplicates: true,
	});
}
