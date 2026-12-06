import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function PreferenceRow({
	id,
	title,
	description,
	checked,
	disabled,
	onCheckedChange,
}: {
	id: string;
	title: string;
	description: string;
	checked: boolean;
	disabled: boolean;
	onCheckedChange: (checked: boolean) => void;
}) {
	return (
		<div className="flex items-start justify-between gap-3 p-4 md:items-center md:gap-4 md:px-5">
			<div className="space-y-1">
				<Label htmlFor={id} className="text-base md:text-sm">
					{title}
				</Label>
				<p className="text-sm text-muted-foreground md:text-[13px]">
					{description}
				</p>
			</div>
			<Switch
				id={id}
				checked={checked}
				disabled={disabled}
				onCheckedChange={onCheckedChange}
			/>
		</div>
	);
}
