export function getPrescribedRate({
	rate,
	isOpen,
}: {
	rate?: number | null;
	isOpen?: boolean;
}) {
	if (isOpen) return "Open";
	if (rate == null) return undefined;
	return `R${rate}`;
}
