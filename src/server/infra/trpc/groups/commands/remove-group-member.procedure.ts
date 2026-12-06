import { removeGroupMemberCommand } from "@/domain/groups/commands/remove-group-member/remove-group-member.command";
import { removeGroupMemberInputSchema } from "@/schemas";
import { adminProcedure } from "@/trpc/procedures/admin.procedure";

export const removeGroupMemberProcedure = adminProcedure
	.input(removeGroupMemberInputSchema)
	.mutation(({ ctx, input }) => removeGroupMemberCommand(input, ctx));
