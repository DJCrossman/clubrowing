"use client";

import {
	IconCaretDown,
	IconCaretUp,
	IconChevronRight,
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
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { TableState } from "@/hooks/useTable";
import {
	formatManufacturer,
	formatMeters,
	formatSeatCode,
	formatSeatSetup,
	formatWeightRange,
} from "@/lib/formatters";
import { routes } from "@/lib/routes";
import type { Boat, BoatsResult } from "@/lib/trpc/types";
import { FilterChip } from "@/scenes/schedule/ScheduleScene/components";
import { type SeatType, SeatTypes } from "@/schemas";

const boatSizes = ["all", ...SeatTypes] as const;
const SEAT_CHIP_LABELS: Record<(typeof SeatTypes)[number], string> = {
	"1": "1x",
	"2": "2x/2-",
	"4": "4x/4+",
	"8": "8+",
};

const columns: ColumnDef<Boat>[] = [
	{
		accessorKey: "name",
		header: () => <div className="lg:w-72">Name</div>,
		cell: ({ row }) => (
			<Link href={routes.boats.view(row.original.id)} className="font-semibold">
				{row.original.name}
			</Link>
		),
		enableHiding: false,
		enableSorting: true,
	},
	{
		accessorKey: "manufacturer",
		header: "Manufacturer",
		cell: ({ row }) => (
			<div className="w-44">
				<Badge variant="outline" className="text-muted-foreground px-1.5">
					{formatManufacturer(row.original.manufacturer)}
				</Badge>
			</div>
		),
		enableSorting: true,
	},
	{
		accessorKey: "seats",
		header: "Seats",
		cell: ({ row }) => (
			<div className="flex items-center gap-2 text-subtle-foreground">
				<span className="inline-flex h-6 min-w-7.5 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-bold text-foreground">
					{formatSeatCode(row.original)}
				</span>
				{formatSeatSetup(row.original)}
			</div>
		),
		enableHiding: false,
		enableSorting: true,
	},
	{
		accessorKey: "rigging",
		header: "Rigging",
		cell: ({ row }) => (
			<span className="text-subtle-foreground">
				{row.original.rigging.charAt(0).toUpperCase() +
					row.original.rigging.slice(1)}
			</span>
		),
		enableSorting: true,
	},
	{
		accessorKey: "meters",
		header: () => <div className="w-full">Meters</div>,
		cell: ({ row }) => (
			<span className="text-subtle-foreground">
				{formatMeters(row.original.meters)}
			</span>
		),
		enableSorting: false,
	},
	{
		accessorKey: "weightRange",
		header: () => <div className="w-full">Weight</div>,
		cell: ({ row }) => (
			<span className="font-semibold tabular-nums">
				{formatWeightRange(row.original.weightRange)}
			</span>
		),
		enableSorting: false,
	},
];

interface IBoatTableProps extends TableState<{ seats: SeatType }> {
	data: BoatsResult;
}

export function BoatTable({
	data,
	pagination,
	sorting,
	filters,
	onPaginationChange,
	onSortingChange,
	onFiltersChange,
}: IBoatTableProps) {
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
			<div className="flex gap-2 overflow-x-auto px-4 pb-3 md:hidden">
				{boatSizes.map((size) => (
					<FilterChip
						key={size}
						isActive={(filters.seats ?? "all") === size}
						onClick={() =>
							onFiltersChange({
								seats: SeatTypes.find((seat) => seat === size),
							})
						}
					>
						{size === "all" ? "All" : SEAT_CHIP_LABELS[size]}
					</FilterChip>
				))}
			</div>
			<div className="flex items-center px-4 pb-4 max-md:hidden lg:px-6">
				<Label htmlFor="view-selector" className="sr-only">
					View
				</Label>
				<Select
					items={boatSizes.map((size) => ({
						value: size,
						label:
							size === "all" ? "All Boats" : formatSeatSetup({ seats: size }),
					}))}
					value={filters.seats ?? "all"}
					onValueChange={(value) =>
						onFiltersChange({
							seats: SeatTypes.find((size) => size === value),
						})
					}
				>
					<SelectTrigger className="flex w-fit" id="view-selector">
						<SelectValue placeholder="Select a view" />
					</SelectTrigger>
					<SelectContent>
						{boatSizes.map((size) => (
							<SelectItem key={size} value={size}>
								{size === "all"
									? "All Boats"
									: formatSeatSetup({ seats: size })}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>
			<div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
				<ul className="flex flex-col gap-2 md:hidden">
					{data.data.length === 0 && (
						<li className="p-4 text-center text-sm text-muted-foreground">
							No results.
						</li>
					)}
					{data.data.map((boat) => (
						<li key={boat.id}>
							<Link
								href={routes.boats.view(boat.id)}
								className="flex items-center gap-3.5 rounded-xl border bg-card p-3.5 text-card-foreground hover:bg-muted"
							>
								<span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted text-base font-bold text-foreground">
									{formatSeatCode(boat)}
								</span>
								<span className="flex min-w-0 flex-1 flex-col gap-0.5">
									<span className="truncate text-[17px] font-semibold">
										{boat.name}
									</span>
									<span className="truncate text-sm text-muted-foreground">
										{formatManufacturer(boat.manufacturer)} ·{" "}
										{boat.rigging.charAt(0).toUpperCase() +
											boat.rigging.slice(1)}
									</span>
								</span>
								<span className="flex shrink-0 flex-col items-end gap-0.5">
									<span className="text-sm font-semibold whitespace-nowrap tabular-nums">
										{formatWeightRange(boat.weightRange)}
									</span>
									<span className="text-xs text-muted-foreground">crew wt</span>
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
											<TableHead
												key={header.id}
												colSpan={header.colSpan}
												onClick={header.column.getToggleSortingHandler()}
											>
												<div className="flex items-center gap-2">
													{header.isPlaceholder
														? null
														: flexRender(
																header.column.columnDef.header,
																header.getContext(),
															)}
													{{
														asc: <IconCaretUp />,
														desc: <IconCaretDown />,
													}[header.column.getIsSorted() as string] ?? null}
												</div>
											</TableHead>
										);
									})}
								</TableRow>
							))}
						</TableHeader>
						<TableBody className="**:data-[slot=table-cell]:first:w-8">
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
										No results.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
					<div className="flex items-center justify-between md:border-t md:px-4 md:py-3">
						<div className="text-muted-foreground hidden flex-1 text-sm md:flex">
							{data.totalCount} boats.
						</div>
						<DataTablePagination table={table} />
					</div>
				</div>
			</div>
		</div>
	);
}
