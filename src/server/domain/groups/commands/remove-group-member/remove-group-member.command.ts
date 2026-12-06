import type { Context } from "@/domain/common/context";
import { DomainError } from "@/domain/common/domain-error";
import type { RemoveGroupMemberInput } from "@/schemas";

export async function removeGroupMemberCommand(
	{ groupId, athleteId }: RemoveGroupMemberInput,
	{ db }: Context,
) {
	const { count } = await db.group_member.deleteMany({
		where: { groupId, athleteId },
	});
	if (count === 0) {
		throw new DomainError("NOT_FOUND", "Member was not added by hand");
	}
	return true;
}
