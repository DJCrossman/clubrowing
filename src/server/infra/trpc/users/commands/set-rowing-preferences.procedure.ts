import { setRowingPreferencesCommand } from "@/domain/users/commands/set-rowing-preferences/set-rowing-preferences.command";
import { setRowingPreferencesSchema } from "@/schemas";
import { protectedProcedure } from "@/trpc/procedures/protected.procedure";

export const setRowingPreferencesProcedure = protectedProcedure
	.input(setRowingPreferencesSchema)
	.mutation(({ ctx, input }) => setRowingPreferencesCommand(input, ctx));
