import { formatCompactDuration, formatMeters } from "@/lib/formatters";
import { getPrescribedRate } from "../../utils/getPrescribedRate";

interface FragmentSplitDisplayProps {
	fragment: {
		rate?: number | null;
		isOpen?: boolean;
		elapsedTime?: number | null;
		distance?: number | null;
		relativeTo: string;
		relativeSplitMs: number;
	};
}

export const FragmentSplitDisplay = ({
	fragment,
}: FragmentSplitDisplayProps) => {
	const relativeSplitSeconds = fragment.relativeSplitMs / 1000;
	const sign =
		relativeSplitSeconds >= 0 ? "+" : relativeSplitSeconds < 0 ? "−" : "";
	const relativeNotation = `${fragment.relativeTo}${sign}${Math.abs(relativeSplitSeconds)}"`;

	return (
		<div className="space-y-1">
			<FragmentDetails fragment={fragment} />
			<div className="flex items-center justify-between gap-2 font-mono text-sm">
				<span className="whitespace-nowrap">{relativeNotation}</span>
			</div>
		</div>
	);
};

interface FragmentDetailsProps {
	fragment: FragmentSplitDisplayProps["fragment"];
}

const FragmentDetails = ({ fragment }: FragmentDetailsProps) => {
	const rate = getPrescribedRate(fragment);

	if (fragment.distance) {
		return (
			<div className="text-sm text-muted-foreground">
				{rate && `${rate} • `}
				{formatMeters(fragment.distance)}
			</div>
		);
	}

	if (fragment.elapsedTime) {
		return (
			<div className="text-sm text-muted-foreground">
				{rate && `${rate} • `}
				{formatCompactDuration(fragment.elapsedTime)}
			</div>
		);
	}

	if (!rate) return null;

	return <div className="text-sm text-muted-foreground">{rate}</div>;
};
