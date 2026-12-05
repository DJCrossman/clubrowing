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
		<>
			<span className="min-w-0 flex-1 truncate text-[15px] font-semibold md:text-sm">
				<FragmentDetails fragment={fragment} />
			</span>
			<span className="shrink-0 text-[13px] tabular-nums text-muted-foreground">
				{fragment.relativeSplitMs != null &&
					`${fragment.relativeTo}${fragment.relativeSplitMs < 0 ? "−" : "+"}${Math.abs(fragment.relativeSplitMs) / 1000}"`}
				{fragment.relativeSplitMs == null && "No split"}
			</span>
		</>
	);
};

interface FragmentDetailsProps {
	fragment: FragmentSplitDisplayProps["fragment"];
}

const FragmentDetails = ({ fragment }: FragmentDetailsProps) => {
	const rate = getPrescribedRate(fragment);

	if (fragment.distance) {
		return (
			<>
				{rate && `${rate} • `}
				{formatMeters(fragment.distance)}
			</>
		);
	}

	if (fragment.elapsedTime) {
		return (
			<>
				{rate && `${rate} • `}
				{formatCompactDuration(fragment.elapsedTime)}
			</>
		);
	}

	return rate;
};
