import {
	type GroupRule,
	resolveAthleteGroups,
} from "@/domain/groups/common/group-membership";
import { type AthleteRow, mapToAthleteDto } from "./map-to-athlete-dto";

export function mapToAthleteWithGroups(row: AthleteRow, rules: GroupRule[]) {
	return {
		...mapToAthleteDto(row),
		groups: resolveAthleteGroups({
			athleteId: row.id,
			memberships: row.memberships,
			rules,
		}),
	};
}
