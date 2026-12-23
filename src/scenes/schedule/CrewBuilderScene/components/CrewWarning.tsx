import { IconAlertTriangle } from "@tabler/icons-react";
import type { ReactNode } from "react";

export const CrewWarning = ({ children }: { children: ReactNode }) => (
	<li className="inline-flex items-center gap-1.5 rounded-full bg-warning-tint px-2.5 py-0.5 text-xs font-semibold text-warning">
		<IconAlertTriangle className="size-3" />
		{children}
	</li>
);
