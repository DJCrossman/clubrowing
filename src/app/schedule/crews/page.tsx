import { z } from "zod";
import { CrewBuilderScene } from "@/scenes/schedule";
import { createAdminCaller } from "@/trpc/caller";

const querySchema = z.object({
	eventId: z.string(),
});

export default async function CrewsPage({
	searchParams,
}: {
	searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
	const { eventId } = querySchema.parse(await searchParams);
	await createAdminCaller();

	return <CrewBuilderScene eventId={eventId} />;
}
