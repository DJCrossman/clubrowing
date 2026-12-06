import {
	type AthleteRow,
	athleteInclude,
} from "@/domain/athletes/common/map-to-athlete-dto";
import type { Context } from "@/domain/common/context";
import {
	type GroupRule,
	resolveAthleteGroupIds,
	resolveGroupMemberIds,
} from "./group-membership";

export type GroupsDb = Pick<
	Context["db"],
	"athlete" | "group" | "group_member" | "group_program" | "membership"
>;

export async function getGroupMembers(
	db: GroupsDb,
	groupId: string,
): Promise<AthleteRow[]> {
	return db.athlete.findMany({
		where: { id: { in: await getGroupMemberIds(db, groupId) } },
		include: athleteInclude,
		orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
	});
}

export async function getGroupMemberIds(
	db: GroupsDb,
	groupId: string,
): Promise<string[]> {
	const [rules, handAdded] = await Promise.all([
		db.group_program.findMany({
			where: { groupId },
			select: { programId: true },
		}),
		db.group_member.findMany({
			where: { groupId },
			select: { athleteId: true },
		}),
	]);
	const programIds = rules.map((rule) => rule.programId);
	return resolveGroupMemberIds({
		programIds,
		memberships: await findRuleMemberships(db, programIds),
		handAddedIds: handAdded.map((member) => member.athleteId),
	});
}

export async function getMemberIdsByGroup(
	db: GroupsDb,
	groupIds: string[],
): Promise<Map<string, string[]>> {
	const rules = groupIds.length
		? await db.group_program.findMany({
				where: { groupId: { in: groupIds } },
				select: { groupId: true, programId: true },
			})
		: [];
	const handAdded = groupIds.length
		? await db.group_member.findMany({
				where: { groupId: { in: groupIds } },
				select: { groupId: true, athleteId: true },
			})
		: [];
	const memberships = await findRuleMemberships(db, [
		...new Set(rules.map((rule) => rule.programId)),
	]);
	return new Map(
		groupIds.map((groupId) => [
			groupId,
			resolveGroupMemberIds({
				programIds: rules
					.filter((rule) => rule.groupId === groupId)
					.map((rule) => rule.programId),
				memberships,
				handAddedIds: handAdded
					.filter((member) => member.groupId === groupId)
					.map((member) => member.athleteId),
			}),
		]),
	);
}

export async function getAthleteGroupIds(
	db: GroupsDb,
	athleteId: string,
): Promise<string[]> {
	const [memberships, handAdded] = await Promise.all([
		db.membership.findMany({
			where: { athleteId },
			select: {
				programId: true,
				program: { select: { startDate: true, endDate: true } },
			},
		}),
		db.group_member.findMany({
			where: { athleteId },
			select: { groupId: true },
		}),
	]);
	const groupPrograms = memberships.length
		? await db.group_program.findMany({
				where: { programId: { in: memberships.map((m) => m.programId) } },
				select: { groupId: true, programId: true },
			})
		: [];
	return resolveAthleteGroupIds({
		memberships,
		groupPrograms,
		handAddedGroupIds: handAdded.map((member) => member.groupId),
	});
}

export async function getAthleteGroups(db: GroupsDb, athleteId: string) {
	const groupIds = await getAthleteGroupIds(db, athleteId);
	return db.group.findMany({
		where: { id: { in: groupIds } },
		select: { id: true, name: true },
		orderBy: { name: "asc" },
	});
}

export async function findGroupRules(db: GroupsDb): Promise<GroupRule[]> {
	const [programRules, handAddedRules] = await Promise.all([
		db.group_program.findMany({
			select: {
				groupId: true,
				programId: true,
				group: { select: { name: true } },
			},
		}),
		db.group_member.findMany({
			select: {
				groupId: true,
				athleteId: true,
				group: { select: { name: true } },
			},
		}),
	]);
	return [...programRules, ...handAddedRules];
}

export async function findRuleMemberships(db: GroupsDb, programIds: string[]) {
	if (!programIds.length) return [];
	return db.membership.findMany({
		where: { programId: { in: programIds } },
		select: {
			athleteId: true,
			programId: true,
			program: { select: { startDate: true, endDate: true } },
		},
	});
}
