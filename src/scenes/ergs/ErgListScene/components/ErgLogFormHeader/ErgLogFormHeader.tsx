import { ChevronLeft, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	DrawerCloseButton,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
} from "@/components/ui/drawer";

interface ErgLogFormHeaderProps {
	title: string;
	ergName: string;
	onBack: () => void;
}

export const ErgLogFormHeader = ({
	title,
	ergName,
	onBack,
}: ErgLogFormHeaderProps) => (
	<>
		<div className="flex items-center justify-between gap-3 pt-4 pr-4 pl-3.5 max-md:hidden">
			<Button
				variant="ghost"
				onClick={onBack}
				className="gap-1 pr-3 pl-1.5 text-subtle-foreground"
			>
				<ChevronLeft className="size-4.5" />
				{ergName}
			</Button>
			<DrawerCloseButton />
		</div>
		<DrawerHeader className="flex flex-row items-center gap-3 border-b max-md:pr-3 max-md:pl-5 md:px-6 md:pt-2">
			<div className="min-w-0 flex-1">
				<DrawerTitle className="text-xl font-bold tracking-tight">
					{title}
				</DrawerTitle>
				<DrawerDescription>{ergName}</DrawerDescription>
			</div>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label="Close"
				onClick={onBack}
				className="size-9 rounded-full bg-muted/70 text-muted-foreground md:hidden"
			>
				<XIcon />
			</Button>
		</DrawerHeader>
	</>
);
