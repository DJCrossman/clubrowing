import { Fragment } from "react";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "./ui/breadcrumb";

interface SiteHeaderProps {
	breadcrumbs: {
		label: string;
		href?: string;
	}[];
	className?: string;
}

export function SiteHeader({ breadcrumbs, className }: SiteHeaderProps) {
	return (
		<header
			className={cn(
				"flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) max-md:hidden",
				className,
			)}
		>
			<div className="flex w-full items-center gap-1 px-5 lg:gap-2">
				<SidebarTrigger className="-ml-1 text-subtle-foreground" />
				<Separator
					orientation="vertical"
					className="mx-2 bg-input data-[orientation=vertical]:h-4"
				/>
				<h1>
					<Breadcrumb>
						<BreadcrumbList className="text-[13px] sm:gap-2">
							<BreadcrumbItem>
								{breadcrumbs.length > 0 && (
									<BreadcrumbLink href="/">Dashboard</BreadcrumbLink>
								)}
								{breadcrumbs.length === 0 && (
									<BreadcrumbPage>Dashboard</BreadcrumbPage>
								)}
							</BreadcrumbItem>
							{breadcrumbs.map((breadcrumb, index) => {
								return (
									// biome-ignore lint/suspicious/noArrayIndexKey: breadcrumbs are static
									<Fragment key={index}>
										<BreadcrumbSeparator className="text-faint-foreground" />
										<BreadcrumbItem>
											{index < breadcrumbs.length - 1 && (
												<BreadcrumbLink href={breadcrumb.href ?? "#"}>
													{breadcrumb.label}
												</BreadcrumbLink>
											)}
											{index === breadcrumbs.length - 1 && (
												<BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
											)}
										</BreadcrumbItem>
									</Fragment>
								);
							})}
						</BreadcrumbList>
					</Breadcrumb>
				</h1>
			</div>
		</header>
	);
}
