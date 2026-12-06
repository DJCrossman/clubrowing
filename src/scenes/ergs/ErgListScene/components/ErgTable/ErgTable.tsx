"use client";

import {
	IconCaretDown,
	IconCaretUp,
	IconChevronRight,
	IconTreadmill,
} from "@tabler/icons-react";
import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	useReactTable,
} from "@tanstack/react-table";
import Link from "next/link";
import { DataTablePagination } from "@/components/data-table-pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { TableState } from "@/hooks/useTable";
import { formatDistance } from "@/lib/formatters";
import { routes } from "@/lib/routes";
import type { Ergs, ErgsResult } from "@/lib/trpc/types";
import { FilterChip } from "@/scenes/schedule/ScheduleScene/components";

const sortPills = [
	{ id: "name", label: "Name" },
	{ id: "manufacturer", label: "Manufacturer" },
	{ id: "serialNumber", label: "Serial Number" },
	{ id: "firmwareVersion", label: "Firmware" },
];

const columns: ColumnDef<Ergs[number]>[] = [
	{
		accessorKey: "name",
		header: () => <div className="lg:w-72">Name</div>,
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<Link
					href={routes.ergs.view(row.original.id)}
					className="font-semibold"
				>
					{row.original.name}
				</Link>
			</div>
		),
		enableSorting: true,
	},
	{
		accessorKey: "ownership",
		header: () => <div>Ownership</div>,
		cell: ({ row }) => (
			<span className="text-subtle-foreground">
				{row.original.ownership === "club" && "Club"}
				{row.original.ownership === "personal" &&
					`Personal · ${row.original.owner?.name}`}
			</span>
		),
		enableSorting: false,
	},
	{
		accessorKey: "meters",
		header: () => <div className="w-full">Total distance</div>,
		cell: ({ row }) => (
			<span className="text-subtle-foreground tabular-nums">
				{formatDistance(row.original.meters)}
			</span>
		),
		enableSorting: false,
	},
	{
		accessorKey: "manufacturer",
		header: () => <div>Manufacturer</div>,
		cell: ({ row }) => (
			<Badge variant="outline" className="text-muted-foreground px-1.5">
				{row.original.manufacturer.toUpperCase()}
			</Badge>
		),
		enableSorting: true,
	},
	{
		accessorKey: "serialNumber",
		header: () => <div>Serial Number</div>,
		cell: ({ row }) => (
			<span className="text-subtle-foreground tabular-nums">
				{row.original.serialNumber || "N/A"}
			</span>
		),
		enableSorting: true,
	},
	{
		accessorKey: "firmwareVersion",
		header: () => <div>Firmware</div>,
		cell: ({ row }) => (
			<span className="text-subtle-foreground tabular-nums">
				{row.original.firmwareVersion || "N/A"}
			</span>
		),
		enableSorting: true,
	},
];

interface IErgTableProps extends TableState {
	data: ErgsResult;
}

export function ErgTable({
	data,
	pagination,
	sorting,
	onPaginationChange,
	onSortingChange,
}: IErgTableProps) {
	const table = useReactTable({
		data: data.data,
		columns,
		state: { pagination, sorting },
		getRowId: (row) => row.id.toString(),
		manualPagination: true,
		manualSorting: true,
		pageCount: data.totalPages,
		rowCount: data.totalCount,
		onPaginationChange,
		onSortingChange,
		getCoreRowModel: getCoreRowModel(),
	});

	return (
		<div className="w-full flex-col justify-start gap-6">
			<fieldset className="flex gap-2 overflow-x-auto px-4 pb-3 md:hidden">
				<legend className="sr-only">Sort by</legend>
				{sortPills.map(({ id, label }) => (
					<FilterChip
						key={id}
						isActive={sorting[0]?.id === id}
						onClick={table.getColumn(id)?.getToggleSortingHandler()}
					>
						{label}
						{sorting[0]?.id === id && !sorting[0].desc && <IconCaretUp />}
						{sorting[0]?.id === id && sorting[0].desc && <IconCaretDown />}
					</FilterChip>
				))}
			</fieldset>
			<div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
				<ul className="flex flex-col gap-2 md:hidden">
					{data.data.length === 0 && (
						<li className="p-4 text-center text-sm text-muted-foreground">
							No ergs found.
						</li>
					)}
					{data.data.map((erg) => (
						<li key={erg.id}>
							<Link
								href={routes.ergs.view(erg.id)}
								aria-labelledby={`erg-${erg.id}-name`}
								aria-describedby={`erg-${erg.id}-details`}
								className="flex items-center gap-3 rounded-xl border bg-card p-3.5 text-card-foreground hover:bg-muted"
							>
								<span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
									<IconTreadmill className="size-6" />
								</span>
								<span className="flex min-w-0 flex-1 flex-col gap-0.5">
									<span
										id={`erg-${erg.id}-name`}
										className="truncate text-[17px] font-semibold"
									>
										{erg.name}
									</span>
									<span
										id={`erg-${erg.id}-details`}
										className="flex min-w-0 flex-col gap-0.5"
									>
										<span className="truncate text-sm text-subtle-foreground">
											{erg.ownership === "club" && "Club"}
											{erg.ownership === "personal" &&
												`Personal · ${erg.owner?.name}`}
										</span>
										<span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums">
											<Badge
												variant="outline"
												className="shrink-0 text-muted-foreground px-1.5"
											>
												{erg.manufacturer.toUpperCase()}
											</Badge>
											<span className="truncate">
												{erg.serialNumber || "N/A"} ·{" "}
												{erg.firmwareVersion || "N/A"}
											</span>
										</span>
									</span>
								</span>
								<span className="flex shrink-0 flex-col items-end gap-0.5">
									<span className="text-sm font-semibold whitespace-nowrap tabular-nums">
										{formatDistance(erg.meters)}
									</span>
									<span className="text-xs text-muted-foreground">total</span>
								</span>
								<IconChevronRight className="size-5 shrink-0 text-muted-foreground" />
							</Link>
						</li>
					))}
				</ul>
				<div className="md:overflow-hidden md:rounded-xl md:border md:bg-card md:text-card-foreground">
					<Table className="max-md:hidden">
						<TableHeader className="sticky top-0 z-10 bg-card">
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow key={headerGroup.id}>
									{headerGroup.headers.map((header) => {
										return (
											<TableHead key={header.id}>
												{!header.isPlaceholder &&
													header.column.getCanSort() && (
														<Button
															variant="ghost"
															size="sm"
															onClick={() => header.column.toggleSorting()}
															className="h-control-sm justify-start p-0 text-left text-xs font-semibold text-muted-foreground hover:bg-transparent"
														>
															{flexRender(
																header.column.columnDef.header,
																header.getContext(),
															)}
															{header.column.getIsSorted() === "asc" && (
																<IconCaretUp className="ml-2 h-4 w-4" />
															)}
															{header.column.getIsSorted() === "desc" && (
																<IconCaretDown className="ml-2 h-4 w-4" />
															)}
														</Button>
													)}
												{!header.isPlaceholder &&
													!header.column.getCanSort() &&
													flexRender(
														header.column.columnDef.header,
														header.getContext(),
													)}
											</TableHead>
										);
									})}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map((row) => (
									<TableRow key={row.id}>
										{row.getVisibleCells().map((cell) => (
											<TableCell key={cell.id}>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</TableCell>
										))}
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={columns.length}
										className="h-24 text-center"
									>
										No ergs found.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
					<div className="flex items-center justify-between md:border-t md:px-4 md:py-3">
						<div className="text-muted-foreground hidden flex-1 text-sm md:flex">
							{data.totalCount} {data.totalCount === 1 ? "erg" : "ergs"}
						</div>
						<DataTablePagination table={table} />
					</div>
				</div>
			</div>
		</div>
	);
}
