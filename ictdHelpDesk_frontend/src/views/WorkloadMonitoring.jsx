import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sidebar, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Table, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { Circle, CircleDot, ClipboardCheck, Contact, FileIcon, MonitorCog, Shield, ShieldUser, UserCog, Wrench } from "lucide-react";
import { useMemo } from "react";

export default function WorkloadMonitoring() {
    const column = useMemo(() => [
        {
            accessorKey: "ticketID",
            header: "Ticket ID"
        },
        {
            accessorKey: "activityspecification",
            header: "Activity Specification"
        },
        {
            accessorKey: "status",
            header: "Status"
        },
        {
            accessorKey: "priority",
            header: "Priority"
        }
    ],[])

    const table = useReactTable({
        data: [],
        columns: column,
        getCoreRowModel: getCoreRowModel()

    })

    return (
         <div className='flex flex-col h-full'>
            <div className="overflow-hidden relative flex-1">
                <SidebarProvider className="h-full min-h-0 rounded-md" style={{
                    "--sidebar-width": "350px"
                }}>
                    <Sidebar className="absolute top-0 left-0 bg-gray-100 rounded-bl-md h-full">
                        <SidebarHeader className="p-4" asChild >
                            <div>
                                <p className="text-xs font-medium text-slate-500">Reponders</p>
                                <Select className="w-full bg-white">
                                    <SelectTrigger className="w-full bg-white" disabled={false}>
                                        <SelectValue placeholder="Select Responder" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {AccountRoles.map((role) => (
                                            <SelectItem key={role.value} value={role.value}>
                                                <div className="flex items-center gap-2">
                                                    <role.icon className="h-4 w-4" />
                                                    {role.text}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </SidebarHeader>
                        <ScrollArea className="min-h-0 h-full">
                        {
                            Array(10).fill(0).map((_, index) => {
                                const Icon = AccountRolesStyle["Administrator"].icon;
                                return (
                                    <div className="flex flex-col items-start gap-3 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" key={index}>
                                        <div className="flex flex-row w-full justify-between items-center">
                                            <Badge variant="outline" className={`${AccountRolesStyle["Administrator"]?.color || ''} text-xs`}>
                                                <Icon className="mr-1 h-3 w-3" />
                                                {AccountRolesStyle["Administrator"].text}
                                            </Badge>
                                        </div>
                                        <div className="flex flex-row gap-2">
                                            <div>
                                                <Avatar className="size-9 border rounded-md grayscale">
                                                    <AvatarImage src={`https://api.dicebear.com/9.x/initials/svg?seed=John Doe`} alt="User Profile" />
                                                    <AvatarFallback>{"U"}</AvatarFallback>
                                                </Avatar>
                                            </div>
                                            <div>
                                                <p className="font-medium">John Doe</p>
                                                <p className="text-xs text-slate-700">Designation</p>
                                                <p className="text-xs text-slate-500">Department Division</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-row items-end justify-end w-full gap-5">
                                            {
                                                ticketStatus.map((status) => {
                                                    const StatusIcon = status.icon;
                                                    return (
                                                        <Tooltip>
                                                            <TooltipTrigger className="flex flex-row gap-1">
                                                                10
                                                                <StatusIcon className="size-4"/>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                <p className="text-xs">{status.text}</p>
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    )
                                            })
                                        }
                                        </div>
                                    </div>
                                )
                            })
                        }
                        </ScrollArea>
                    </Sidebar>
                    <SidebarInset>
                        <div className="py-2 px-4 border-b flex flex-row items-center gap-2">
                            <SidebarTrigger/>
                            <p className="font-medium text-xs">Responder Details</p>
                        </div>
                        <div className="flex flex-1 flex-col">
                            <div className="@container/main flex flex-1 flex-col gap-2">
                                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                                    <div className="flex flex-col px-6 justify-between gap-5">
                                        <div className="flex flex-row justify-between w-full items-center">
                                            <div className="flex flex-row gap-3 items-center w-1/5">
                                                <div>
                                                    <Avatar className="size-16 border rounded-md grayscale">
                                                        <AvatarImage src={`https://api.dicebear.com/9.x/initials/svg?seed=John Doe`} alt="User Profile" />
                                                        <AvatarFallback>{"U"}</AvatarFallback>
                                                    </Avatar>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-2xl">John Doe</p>
                                                    <p className="text-xs text-slate-700">Designation</p>
                                                    <p className="text-xs text-slate-500">Department Division</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 w-3/5">
                                                {
                                                    Array(4).fill(0).map(() => {
                                                        return (
                                                            <div className="rounded-md w-full flex flex-row gap-2 justify-end">
                                                                <div className="bg-slate-700 size-10 rounded-md flex items-center justify-center">
                                                                    <Wrench className="size-5 text-white"/>
                                                                </div>
                                                                <div className="flex flex-col items-start">
                                                                    <p className="text-xs font-medium text-slate-500">Active Tickets</p>
                                                                    <p className="text-2xl font-medium">100 <span className="text-xs">tickets</span></p>
                                                                </div>
                                                            </div>
                                                        )
                                                    })
                                                }
                                            </div>
                                        </div>
                                        <div className="overflow-hidden rounded-lg border">
                                            <Table>
                                                <TableHeader className="bg-muted sticky top-0 z-10">
                                                    {
                                                         table.getHeaderGroups().map((headerGroup) => (
                                                            <TableRow key={headerGroup.id}>
                                                                {headerGroup.headers.map((header) => (
                                                                    <TableHead key={header.id} className="p">
                                                                        {
                                                                            header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())
                                                                        }
                                                                    </TableHead>
                                                                ))}
                                                            </TableRow>
                                                        ))
                                                    }
                                                    
                                                </TableHeader>
                                            </Table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </div>
        </div>
    )
}

const AccountRolesStyle = {
        "All" : {
            icon: Contact,
            text: "All Reponders",
            value: "all"
        },
        "Administrator" : {
            icon: ShieldUser,
            text: "Administrator",
            color: "bg-purple-100 text-purple-800",
            value: 2
        },
        "Manager" : {
            icon: MonitorCog,
            text: "Managers",
            color: "bg-blue-100 text-blue-800",
            value: 3
        },
        "Officer" : {
            icon: Wrench,
            text: "Officers",
            color: "bg-green-100 text-green-800",
            value: 4
        },
}

const AccountRoles = [
    {
            icon: Contact,
            text: "All Reponders",
            value: "all"
        },
        {
            icon: ShieldUser,
            text: "Administrators",
            value: 2
        },
        {
            icon: MonitorCog,
            text: "Managers",
            value: 3
        },
        {
            icon: Wrench,
            text: "Officers",
            value: 4
        },
]

const ticketStatus = [
        {
            icon: FileIcon,
            text: "Active Tickets",
            siteHeader : "Active",
            userHeader : "My Active Tickets"
        },
        {
            icon: Wrench,
            text: "Responded Tickets",
            siteHeader : "Responded",
            userHeader : "Responded Tickets"
        },
        {
            icon: ClipboardCheck,
            text: "Resolved Tickets",
            siteHeader : "Resolved",
            userHeader : "Resolved Tickets"
        },
        {
            icon: CircleDot,
            text: "Closed Tickets",
            siteHeader : "Closed",
            userHeader : "Closed Tickets"
        }
    ]
