import { IconSearch } from "@tabler/icons-react";
import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";

export function PickerSearch(props: ComponentProps<typeof Input>) {
	return (
		<div className="relative">
			<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
			<Input
				autoFocus
				aria-label={props.placeholder}
				className="pl-8 md:text-[13px]"
				{...props}
			/>
		</div>
	);
}
