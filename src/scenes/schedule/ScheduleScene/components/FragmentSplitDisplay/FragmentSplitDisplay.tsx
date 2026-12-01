import { formatCompactDuration, formatMeters } from "@/lib/formatters";
import { getPrescribedRate } from "../../utils/getPrescribedRate";

interface FragmentSplitDisplayProps {
	fragment: {
		rate?: number | null;
		isOpen?: boolean;
		elapsedTime?: number | null;
		distance?: number | null;
		relativeTo?: string | null;
		relativeSplitMs?: number | null;
	};
}

export const FragmentSplitDisplay = ({
	fragment,
}: FragmentSplitDisplayProps) => {
	return (
		<div className="space-y-1">
			<FragmentDetails fragment={fragment} />
			<div className="flex items-center justify-between gap-2 font-mono text-sm">
				{fragment.relativeSplitMs != null && (
					<span className="whitespace-nowrap">
						{`${fragment.relativeTo}${fragment.relativeSplitMs < 0 ? "−" : "+"}${Math.abs(fragment.relativeSplitMs) / 1000}"`}
					</span>
				)}
				{fragment.relativeSplitMs == null && (
					<span className="font-sans text-muted-foreground">No split</span>
				)}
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
