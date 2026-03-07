import { flexRender, getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { use, useMemo, useState } from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from "../ui/select";
import { CircleChevronDown, CircleDot, CircleEqual, Ellipsis, Flame, MessageCircleQuestionMark, OctagonAlert, UserCog, Wrench } from "lucide-react";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import { format, formatDistanceToNow } from "date-fns";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useNavigate } from "react-router-dom";

const DataTables = ({data, isLoading}) => {
    const nav = useNavigate();
    const columns = useMemo(() => [
    {
        accessorKey: "activitySpecification",
        header: "Activity Specification",
        cell: ({cell}) => {
            const row = cell.row.original;  
            return(
                <div>
                    <p>{row.activitySpecification.name}</p>
                    <p className="text-xs text-gray-400">{row.activity.name}</p>
                </div>
            )
        }
    },
    {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ cell }) => {
            const priority = cell.row.original.priority; 

            const styling = {
                Critical: {
                    name: "Critical",
                    icon: <Flame strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                    color: "text-red-700",
                    bg: "bg-red-700/10"
                },
                High: {
                    name: "High",   
                    icon: <OctagonAlert strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                    color: "text-orange-700",
                    bg: "bg-orange-700/10"
                },
                Medium: {
                    name: "Medium",
                    icon: <CircleEqual strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                    color: "text-yellow-700",
                    bg: "bg-yellow-700/10"
                },
                Low: {
                    name: "Low",
                    icon: <CircleChevronDown strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                    color: "text-green-700",
                    bg: "bg-green-700/10"
                }
                
            };

            return (
                <Badge variant="outline" className={`${styling[priority.name]?.color || ''} ${styling[priority.name]?.bg || ''}`}>
                    <div className="flex items-center gap-2">
                        {styling[priority.name]?.icon || ''}
                        <span>{styling[priority.name]?.name || priority.name}</span>
                    </div>
                </Badge>
            )
        }
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ cell }) => {
            const status = cell.row.original; // Get the value (e.g., "Critical")
            const styling = {
                    Open: {
                        color: "text-blue-700",
                        bg:"bg-blue-700/10",
                        icon: <MessageCircleQuestionMark strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Assigned: {
                        color: "text-purple-700",
                        bg: "bg-purple-700/10",
                        icon: <UserCog strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Responded: {
                        color: "text-emerald-700",
                        bg: "bg-emerald-700/10",
                        icon: <Wrench strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Closed: {
                    color: "text-slate-700",
                    bg: "bg-slate-700/10",
                    icon: <CircleDot strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    }
                };
            return (
                <>
                    <div className="space-x-2 flex items-center">
                        <Badge variant="outline" className={`${styling[status.status.name]?.color || ''} ${styling[status.status.name]?.bg || ''}`}>
                            <div className="flex items-center gap-2">
                                {styling[status.status.name]?.icon || ''}
                                <span>{status.status.name}</span>
                            </div>
                        </Badge>
                        {
                            Array.isArray(status.assignment) && status.assignment.length > 0 && (
                                <Badge variant="outline">
                                    <span className="bg-slate-300 w-4 h-4 rounded-full text-xs text-center">{status.assignment.length}</span>
                                    <span>{status.status.name}</span>
                                    
                                </Badge>
                            )
                        }
                    </div>
                </>
            )
        }
    },
    {
        accessorKey: "created_at",
        header: "Ticket Created At",
        cell: ({cell}) => {
            const row = cell.row.original;
            const date = format(new Date(row.created_at), 'MMM dd yyyy, hh:mmaa');
            return (
                <div>
                    <p>{date}</p>
                    <p className="text-xs text-gray-400">{formatDistanceToNow(new Date(row.created_at), { addSuffix: true })}</p>
                </div>
            )
        }
    },
    {
        id: "actions",
        cell: ({cell}) => {
            const row = cell.row.original;
            return (
                <div className="w-full flex justify-end px-4">
                    <Button variant="ghost" size="icon" onClick={() => nav(`/ticket/${row.ticketId}/details`)}>
                        <Ellipsis className="w-5 h-5"/>
                    </Button>
                </div>
            )
        }
    }
],[])


    const table = useReactTable({
        data: data || [],
        columns,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel()
    })

    return (
       <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                    <div className="px-4 flex flex-col gap-4 md:px-6 lg:px-8">
                        <div>
                            <h2 className="text-2xl font-bold tracking-tight">Your Recent Tickets</h2>
                            <p className="text-muted-foreground text-sm">Here are the tickets you have submitted recently.</p>
                        </div>
                        <div className="overflow-hidden rounded-lg border">
                            <Table>
                                <TableHeader>
                                    {
                                        table.getHeaderGroups().map((headerGroup) => (
                                            <TableRow key={headerGroup.id}>
                                                {headerGroup.headers.map((header) => (
                                                    <TableHead key={header.id}>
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
                                        isLoading ? 
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <TableRow key={`skeleton-${i}`}>
                                                {table.getVisibleLeafColumns().map((column) => {
                                                    const hasAccessor = !!(column.columnDef.accessorKey || column.columnDef.accessorFn);
                                                    const isNamedDataColumn = ["fullname", "office/department/division"].includes(column.id);
                                                    const isDataColumn = (hasAccessor || isNamedDataColumn) &&
                                                                        column.id !== "select" && 
                                                                        column.id !== "actions";
                                                    return (
                                                        <TableCell key={column.id}>
                                                            {isDataColumn ? <Skeleton className="h-6 w-full" /> : null}
                                                        </TableCell>
                                                    )
                                                })}
                                            </TableRow>
                                        )) 
                                        : table.getRowModel().rows.length ?
                                        table.getRowModel().rows.map((row) => (
                                            <TableRow key={row.id}>
                                                {
                                                    row.getVisibleCells().map((cell) => (
                                                        <TableCell key={cell.id}>
                                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                        </TableCell>
                                                    ))
                                                }
                                            </TableRow>
                                        )): null
                                    }
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DataTables;

