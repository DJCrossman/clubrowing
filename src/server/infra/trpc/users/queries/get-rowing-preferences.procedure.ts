import { getRowingPreferencesQuery } from "@/domain/users/queries/get-rowing-preferences/get-rowing-preferences.query";
import { protectedProcedure } from "@/trpc/procedures/protected.procedure";

export const getRowingPreferencesProcedure = protectedProcedure.query(
	({ ctx }) => getRowingPreferencesQuery(undefined, ctx),
);
