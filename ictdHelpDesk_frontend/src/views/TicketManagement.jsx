import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Circle, CircleQuestionMark, EllipsisVertical, Flame, MessageCircle, MessageCircleQuestionMark, OctagonAlert, Plus, UserCog, Wrench } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTables from "@/components/TicketManagement/DataTables";
import Tickets from "../SampleTickets.json";
import { Checkbox } from "@/components/ui/checkbox";
import { format, addDays, formatDistanceToNow } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarProvider } from "@/components/ui/sidebar";
import AddTicket from "@/components/TicketManagement/AddTicket";

export default function TicketManagement() {
    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                    <Tabs 
                            defaultValue="all-tickets" 
                            className="w-full flex-col justify-start gap-6 flex-1">
                            <div className="flex items-center justify-between px-4 lg:px-6">
                                <div className="flex flex-row gap-2">
                                    <label htmlFor="view-selector" className="sr-only">
                                        Ticket Types
                                    </label>
                                    {/* PLease update this accordingly */}
                                    <Select defaultValue="all-tickets">  
                                        <SelectTrigger className="flex w-fit @4xl/main:hidden"
                                            size="sm"
                                            id="view-selector"
                                        >
                                            <SelectValue placeholder="Select Ticket Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all-tickets">
                                                <Wrench className="w-4 h-4" data-icon="inline-start"/>
                                                All Ticket
                                            </SelectItem>
                                            <SelectItem value="admins">
                                                <Flame className="w-4 h-4" data-icon="inline-start"/>
                                                Critical 
                                            </SelectItem>
                                            <SelectItem value="managers">
                                                <OctagonAlert className="w-4 h-4" data-icon="inline-start"/>
                                                High</SelectItem>
                                            <SelectItem value="officers">
                                                <CircleQuestionMark className="w-4 h-4" data-icon="inline-start"/>
                                                Medium</SelectItem>
                                            <SelectItem value="users">
                                                <MessageCircle className="w-4 h-4" data-icon="inline-start"/>
                                            Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <TabsList className="**:data-[slot=badge]:bg-muted-foreground/30 hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1 @4xl/main:flex">
                                        <TabsTrigger value="all-tickets" className="hover:cursor-pointer">
                                            <Wrench className="w-4 h-4" data-icon="inline-start"/>
                                            All Ticket</TabsTrigger>
                                        <TabsTrigger value="critical" className="hover:cursor-pointer">
                                            <Flame className="w-4 h-4" data-icon="inline-start"/>
                                            Critical </TabsTrigger>
                                        <TabsTrigger value="high" className="hover:cursor-pointer">
                                            <OctagonAlert className="w-4 h-4" data-icon="inline-start"/>
                                            High</TabsTrigger>
                                        <TabsTrigger value="medium" className="hover:cursor-pointer">
                                            <CircleQuestionMark className="w-4 h-4" data-icon="inline-start"/>
                                            Medium</TabsTrigger>
                                        <TabsTrigger value="low" className="hover:cursor-pointer">
                                            <MessageCircle className="w-4 h-4" data-icon="inline-start"/>
                                            Low</TabsTrigger>
                                    </TabsList>
                                </div>
                                <Dialog>
                                <DialogTrigger>
                                        <Button className="flex items-center gap-2 hover:cursor-pointer" size="sm">
                                            <Plus className="w-4 h-4" />
                                            <span className="hidden @4xl/main:inline">Add Ticket</span>
                                        </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-5xl">
                                  <AddTicket/>
                                </DialogContent>
                                </Dialog>
                            </div>
                            <TabsContent value="all-tickets" className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6 justify-between">
                                <DataTables data={Tickets} columns={columns}/>
                            </TabsContent>
                             <TabsContent value="critical" className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6 justify-between">
                                
                            </TabsContent>
                            
                            
                        </Tabs>
                </div>
            </div>
        </div>
    )
}

const columns = [
     {
        id:"select",
        header : ({ table }) => (
            <div className="flex items-center justify-center">
                <Checkbox checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} />
            </div>
        ),
        cell: ({ row }) => (
            <div className="flex items-center justify-center">
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                />
            </div>
        )
    },
    {
        accessorKey: "activitySpecification",
        header: "Activity Specification",
        cell: ({cell}) => {
            const row = cell.row.original;

            return(
                <div>
                    <p>{row.activitySpecification}</p>
                    <p className="text-xs text-gray-400">{row.activity}</p>
                </div>
            )
        }
    },
    {
        accessorKey: "requester_id",
        header: "Service Requester",
        cell: ({cell}) => {
            const row = cell.row.original;
            return (
                <div>
                    {row.requester_id.map((requester) => (
                        <>
                        <p key={requester.id}>{requester.name}</p>
                        {requester.Office && requester.Office.map((office) => (
                            <p key={office.id} className="text-xs text-gray-400">{office.name}</p>
                        ))}
                        </>
                    ))}              
                </div>
            )
        }
    },
    {
        accessorKey: "priority_id",
        header: "Priority",
        cell: ({ cell }) => {
            const priority = cell.row.original; // Get the value (e.g., "Critical")
            const styling = {
                Critical: {
                color: "text-rose-700",
                icon: <Flame strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                High: {
                color: "text-orange-700",
                icon: <OctagonAlert strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                Medium: {
                color: "text-yellow-700",
                icon: <CircleQuestionMark strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                Low: {
                color: "text-indigo-700",
                icon: <MessageCircle strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                }
            };

            return (
                priority.priority_id.map((level, index) => (
                    <div key={index} className={`flex items-center gap-2 ${styling[level.name].color} font-bold`}>
                        {styling[level.name].icon}
                        <span>{level.name}</span>
                    </div>
                ))
            )
        }
    },
    {
        accessorKey: "status_id",
        header: "Status",
        cell: ({ cell }) => {
            const status = cell.row.original; // Get the value (e.g., "Critical")
            const styling = {
                    Opened: {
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
                    bg: "bg-slate-700/10"
                    //icon: <MessageCircle strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                    }
                };
            return (
                <>
                    {status.status_id.map((level, index) => (
                        <Badge variant="outline" className={`${styling[level.name]?.color || ''} ${styling[level.name]?.bg || ''}`}>
                                <div key={index} className={`flex items-center gap-2`}>
                                    <span>{level.name}</span>
                                    {styling[level.name]?.icon}
                                </div>
                        </Badge>
                    ))}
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
        cell: ({row}) => {
            
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="data-[state=open]:bg-muted text-muted-foreground flex size-8" size="icon">
                            <EllipsisVertical/>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem>
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            View Details
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        }
    }
]