import { DateTime } from "luxon";

export interface ProgramWindow {
	startDate: Date | null;
	endDate: Date | null;
}

export interface ProgramMembership {
	athleteId: string;
	programId: string;
	program: ProgramWindow;
}

export type GroupRule =
	| { groupId: string; programId: string; group: { name: string } }
	| { groupId: string; athleteId: string; group: { name: string } };

export interface AthleteGroup {
	id: string;
	name: string;
}

export interface CoachCandidate {
	role: string;
	memberships: { program: ProgramWindow & { name: string } }[];
}

export function todayIsoDate(): string {
	return DateTime.now().toISODate();
}

export function isProgramActive(
	program: ProgramWindow,
	today: string = todayIsoDate(),
): boolean {
	const start = program.startDate ? toIsoDate(program.startDate) : null;
	const end = program.endDate ? toIsoDate(program.endDate) : null;
	return (!start || start <= today) && (!end || today <= end);
}

export function resolveGroupMemberIds({
	programIds,
	memberships,
	handAddedIds = [],
	today = todayIsoDate(),
}: {
	programIds: string[];
	memberships: ProgramMembership[];
	handAddedIds?: string[];
	today?: string;
}): string[] {
	const rulePrograms = new Set(programIds);
	return [
		...new Set([
			...memberships
				.filter(
					(m) =>
						rulePrograms.has(m.programId) && isProgramActive(m.program, today),
				)
				.map((m) => m.athleteId),
			...handAddedIds,
		]),
	];
}

export function resolveAthleteGroupIds({
	memberships,
	groupPrograms,
	handAddedGroupIds = [],
	today = todayIsoDate(),
}: {
	memberships: Omit<ProgramMembership, "athleteId">[];
	groupPrograms: { groupId: string; programId: string }[];
	handAddedGroupIds?: string[];
	today?: string;
}): string[] {
	const activeProgramIds = new Set(
		memberships
			.filter((m) => isProgramActive(m.program, today))
			.map((m) => m.programId),
	);
	return [
		...new Set([
			...groupPrograms
				.filter((rule) => activeProgramIds.has(rule.programId))
				.map((rule) => rule.groupId),
			...handAddedGroupIds,
		]),
	];
}

export function resolveAthleteGroups({
	athleteId,
	memberships,
	rules,
	today = todayIsoDate(),
}: {
	athleteId?: string;
	memberships: Omit<ProgramMembership, "athleteId">[];
	rules: GroupRule[];
	today?: string;
}): AthleteGroup[] {
	const groupIds = new Set(
		resolveAthleteGroupIds({
			memberships,
			groupPrograms: rules.filter((rule) => "programId" in rule),
			handAddedGroupIds: rules
				.filter((rule) => "athleteId" in rule && rule.athleteId === athleteId)
				.map((rule) => rule.groupId),
			today,
		}),
	);
	const groups = new Map<string, AthleteGroup>();
	for (const rule of rules) {
		if (groupIds.has(rule.groupId)) {
			groups.set(rule.groupId, { id: rule.groupId, name: rule.group.name });
		}
	}
	return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function isCoach(
	athlete: CoachCandidate,
	today: string = todayIsoDate(),
): boolean {
	return (
		athlete.role === "admin" ||
		athlete.memberships.some(
			(m) => isProgramActive(m.program, today) && /coach/i.test(m.program.name),
		)
	);
}

function toIsoDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}
