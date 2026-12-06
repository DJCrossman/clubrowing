import { addGroupMembersCommand } from "@/domain/groups/commands/add-group-members/add-group-members.command";
import { addGroupMembersInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const addGroupMembersProcedure = adminProcedure
	.input(addGroupMembersInputSchema)
	.mutation(({ ctx, input }) => addGroupMembersCommand(input, ctx));
