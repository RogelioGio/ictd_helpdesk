import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { useEffect, useMemo } from "react"
import { TableHead, TableHeader, TableRow, Table, TableBody, TableCell } from "../ui/table"
import { Skeleton } from "../ui/skeleton"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Circle, CircleChevronDown, CircleDot, CircleEqual, ClipboardCheck, FileIcon, Flame, OctagonAlert, Wrench } from "lucide-react"
import { Badge } from "../ui/badge"
import { differenceInDays, format, formatDistanceToNow } from "date-fns"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Button } from "../ui/button"

const DataTable = ({assignedTickets, isloading}) => {
    const column = useMemo(() => [
        {
            accessorKey: "ticketId",
            header: "Tickets",
            cell: ({row}) => {
                const priority = row.original.priority.name;
                const priorityInfo = ticketPriority[priority];
                return (
                    <div className="flex flex-row gap-2">
                        <div className="flex flex-col">
                            <p className="text-sm font-medium">#{row.original.ticketId}</p>
                            <p className="text-xs text-slate-500">{row.original.activitySpecification.name} - {row.original.activity.name}</p>
                        </div>
                        <div>
                            <Badge variant="outline" size="lg" className={`${priorityInfo.color} ${priorityInfo.border} border ${priorityInfo.textColor}`}>
                                <priorityInfo.icon data-icon="inline-start"/>
                                {priority}
                            </Badge>
                        </div>
                    </div>
                )
            }
        },
        {
            accessorKey: 'latestTimelineStatus',
            header: "Current Status",
            cell: ({row}) => {
                const status = row.original.latestTimelineStatus?.name;
                const statusInfo = ticketStatus[status] || {
                    icon: Circle,
                    text: "Unknown Status",
                    created_at: row.original.latestTimelineStatus?.created_at || "N/A",
                }
                return (
                    <div className="flex gap-2 items-center">
                        <div className={`size-10 rounded-md flex items-center justify-center ${statusInfo.color} ${statusInfo.border} border`}>
                            <statusInfo.icon className={`size-5 ${statusInfo.textColor}`}/>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-500">{statusInfo.text}:</p>
                            {/* <p className="text-sm font-bold">{formatDistanceToNow(row.original.latestTimelineStatus?.timestamp) || "No description available"}</p> */}
                            {row.original.latestTimelineStatus?.created_at ? 
                                <p className="text-sm font-bold">{differenceInDays(new Date(), new Date(row.original.latestTimelineStatus.created_at)) > 1 ? format(new Date(row.original.latestTimelineStatus.created_at), "MMM dd, yyyy") 
                                    : formatDistanceToNow(new Date(row.original.latestTimelineStatus.created_at), { addSuffix: true })}</p> 
                                : <p className="text-sm font-bold">No description available</p>}
                        </div>
                    </div>
                )
            }
        }
    ],[])

    const table = useReactTable({
        data: assignedTickets || [],
        columns: column,
        getCoreRowModel: getCoreRowModel()

    })

    useEffect(() => {
        console.log(assignedTickets)
    }, [assignedTickets])
    
    
    return (
        <div className="flex flex-col flex-1 h-full justify-between">
            <div className="overflow-hidden rounded-lg border">
                <Table>
                        <TableHeader className="bg-muted sticky top-0 z-10">
                            {
                                    table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="px-4">
                                                {
                                                    header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())
                                                }
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))
                            }
                        </TableHeader>
                        <TableBody>
                            {
                                isloading ?
                                Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={`skeleton-${i}`}>
                                    {table.getVisibleLeafColumns().map((column) => {
                                        const hasAccessor = !!(column.columnDef.accessorKey || column.columnDef.accessorFn);
                                        const isNamedDataColumn = ["fullname", "office/department/division"].includes(column.id);
                                        const isDataColumn = (hasAccessor || isNamedDataColumn) &&
                                                            column.id !== "select" && 
                                                            column.id !== "actions";
                                        return (
                                            <TableCell key={column.id} className="px-4">
                                                {isDataColumn ? <Skeleton className="h-6 w-full" /> : null}
                                            </TableCell>
                                        )
                                    })}
                                </TableRow> 
                                )) : table.getRowModel().rows.length ?
                                table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id} onClick={() => nav(`/ticket/${row.original.ticketId}/details`)} className="cursor-pointer">
                                        {
                                            row.getVisibleCells().map((cell) => (
                                                <TableCell key={cell.id} className="p-4">
                                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                </TableCell>
                                            ))
                                        }
                                    </TableRow>
                                )) :
                                <TableRow>
                                    <TableCell colSpan={table.getVisibleLeafColumns().length} className="py-5 text-center">
                                        No Ticket given the current filter(s) applied.
                                    </TableCell>
                                </TableRow>

                            }
                        </TableBody>
                    </Table>
            </div>
            <div className="flex flex-row justify-between">
                <div className="flex items-center justify-between px-4">
                    <div className="hidden items-center gap-2 lg:flex">
                        <label htmlFor="rows-per-page" className="text-sm font-medium">
                            Rows per page
                        </label>
                        <Select
                            value={`${table.getState().pagination.pageSize}`}
                            onValueChange={(value) => {
                            table.setPageSize(Number(value))
                            }}
                        >
                            <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                            <SelectValue
                                placeholder={table.getState().pagination.pageSize}
                            />
                            </SelectTrigger>
                            <SelectContent side="top">
                            {[10, 20, 30, 40].map((pageSize) => (
                                <SelectItem key={pageSize} value={`${pageSize}`}>
                                {pageSize}
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div className="flex w-full justify-between items-center gap-8 lg:w-fit">
                    <div className="flex w-fit items-center justify-center text-sm font-medium">
                    Page {table.getState().pagination.pageIndex + 1} of{" "}
                    {table.getPageCount()}
                    </div>

                    <div className="ml-auto flex items-center gap-2 lg:ml-0">
                    <Button
                        variant="outline"
                        className="hidden h-8 w-8 p-0 lg:flex"
                        onClick={() => table.setPageIndex(0)}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <span className="sr-only">Go to first page</span>
                        <ChevronsLeft />
                    </Button>
                    <Button
                        variant="outline"
                        className="size-8"
                        size="icon"
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                    >
                        <span className="sr-only">Go to previous page</span>
                        <ChevronLeft />
                    </Button>
                    <Button
                        variant="outline"
                        className="size-8"
                        size="icon"
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                    >
                        <span className="sr-only">Go to next page</span>
                        <ChevronRight />
                    </Button>
                    <Button
                        variant="outline"
                        className="hidden size-8 lg:flex"
                        size="icon"
                        onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                        disabled={!table.getCanNextPage()}
                    >
                        <span className="sr-only">Go to last page</span>
                        <ChevronsRight />
                    </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DataTable;

const ticketPriority = {
    "Critical" : {
        icon: Flame,
        title: "Critical",
        color: "bg-red-500/30",
        textColor: "text-red-800",
        border: "border-red-500"
    },
    "High" : {
        icon: OctagonAlert,
        title: "High",
        color: "bg-orange-500/30",
        textColor: "text-orange-800",
        border: "border-orange-500"
    },
    "Medium" : {
        icon: CircleEqual,
        title: "Medium",
        color: "bg-yellow-500/30",
        textColor: "text-yellow-800",
        border: "border-yellow-500"
    },
    "Low" : {
        icon: CircleChevronDown,
        title: "Low",
        color: "bg-green-500/30",
        textColor: "text-green-800",
        border: "border-green-500"

    }
}


const ticketStatus = {
        "Responded" : {
            icon: Wrench,
            text: "Ticket Responded",
            siteHeader : "Responded",
            userHeader : "Responded Tickets",
            color: "bg-green-500/50",
            textColor: "text-green-800",
            border: "border-green-500",
        },
        "Resolved" : {
            icon: ClipboardCheck,
            text: "Ticket Resolved",
            siteHeader : "Resolved",
            userHeader : "Resolved Tickets",
            color: "bg-yellow-500/50",
            textColor: "text-yellow-800 ",
            border: "border-yellow-500",
        },
        "Closed" : {
            icon: Circle,
            text: "Ticket Closed",
            siteHeader : "Closed",
            userHeader : "Closed Tickets",
            color: "bg-slate-500/50",
            textColor: "text-slate-800",
            border: "border-slate-500",
        }
}

