import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Circle, CircleChevronDown, CircleDot, CircleEqualIcon, CircleMinus, CircleQuestionMark, ClipboardCheck, EllipsisVertical, Eye, File, Flame, MessageCircle, MessageCircleQuestionMark, OctagonAlert, Pencil, Plus, Trash, UserCog, Wrench } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DataTables from "@/components/TicketManagement/DataTables";
import { Checkbox } from "@/components/ui/checkbox";
import { format, addDays, formatDistanceToNow, set } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SidebarProvider } from "@/components/ui/sidebar";
import AddTicket from "@/components/TicketManagement/AddTicket";
import { useCallback, useEffect, useMemo, useState } from "react";
import axiosClient from "@/AxiosClient";
import { toast } from "sonner";
import AssignTicket from "@/components/TicketManagement/AssignTicket";
import DeleteTicket from "@/components/TicketManagement/DeleteTicket";
import { useNavigate } from "react-router-dom";

export default function TicketManagement() {
    const [tickets, setTickets] = useState([]);
    const [ticket, setTicket] = useState(null);
    const [openAssign, setOpenAssign] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [open, setOpen] = useState(false);
    const [activeTicketStaus, setActiveTicketStatus] = useState("all-tickets");
    const [isLoading, setIsLoading] = useState(true);
    const nav = useNavigate();

    const fetchTickets = useCallback(() => {
        setIsLoading(true); 
        axiosClient.get('api/tickets', {
            params:{
                isActive: false,
                criticality_id: "",
            }
        }).then(({data}) => {
            setTickets(data.data);
            setIsLoading(false);
        }).catch(error => {            
            console.error('Error fetching tickets:', error);
            setIsLoading(false);
        });
    },[]);

    const updateTicketCriticalLevel = useCallback((ticket, criticalLevel) => {

        setTickets((prev) => {
            return prev.map((t) => 
                t.id === ticket 
                    ? { ...t, priority: { ...t.priority, id: Number(criticalLevel) } } 
                    : t
            );
        });

        axiosClient.patch(`api/tickets/${ticket}/priority`, { priority_id: criticalLevel })
            .catch(error => {
                setTickets(snapshot);
                console.error('Error. Rolling back to snapshot...', error);
                toast.error("Failed to update critical level. Please try again.");
            });
    }, [])
    
    const filterTicketByStatus = useMemo(() => {
        if(activeTicketStaus === "all-tickets") return tickets 
        console.log(activeTicketStaus);
        console.log(tickets.filter((ticket) => ticket.status.id === Number(activeTicketStaus)))
        return tickets.filter((ticket) => ticket.status.id === Number(activeTicketStaus));
    }, [tickets, activeTicketStaus]);

    const columns = useMemo(() => [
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
                    <p>{row.activitySpecification.name}</p>
                    <p className="text-xs text-gray-400">{row.activity.name}</p>
                </div>
            )
        }
    },
    {
        accessorKey: "requester",
        header: "Service Requester",
        cell: ({cell}) => {
            const row = cell.row.original;
            return (
                <div>
                    <p key={row.requester.id}>{row.requester.name}</p>
                    <p key={row.requester.office_department_division.id} className="text-xs text-gray-400">{row.requester.office_department_division.name}</p>
                </div>
            )
        }
    },
    {
        accessorKey: "priority",
        header: "Priority",
        cell: ({ cell }) => {
            const currentStatus = [3, 4, 5, 6].includes(cell.row.original.status.id);
            const styling = {
                Critical: {
                icon: <Flame strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                High: {
                icon: <OctagonAlert strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                Medium: {
                icon: <CircleEqualIcon strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                },
                Low: {
                icon: <CircleChevronDown strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>
                }
            };

            const handleChange = (value) => {
                requestAnimationFrame(() => {
                    updateTicketCriticalLevel(cell.row.original.id, value);
                });
            }

            if(currentStatus) {
                return (
                    <div className="flex flex-row gap-2">
                        {styling[cell.row.original.priority.name.trim()]?.icon}
                        <p>{cell.row.original.priority.name}</p>
                    </div>
                )
            }
            return (
                <Select onValueChange={handleChange} defaultValue={cell.row.original.priority?.id ? cell.row.original.priority?.id : undefined }>
                    <SelectTrigger className="flex flex-row w-50" size="sm">
                        <SelectValue placeholder="Assign Priority Level" className="flex flex-row"/>
                    </SelectTrigger>
                    <SelectContent align="end">
                        <SelectGroup>
                            <SelectLabel>Set Priority</SelectLabel>
                            <SelectItem value={1}> 
                                {styling["Critical"].icon}
                                Critical
                                </SelectItem>
                            <SelectItem value={2}>
                                {styling["High"].icon}
                                High
                                </SelectItem>
                            <SelectItem value={3}>
                                {styling["Medium"].icon}
                                Medium
                                </SelectItem>
                            <SelectItem value={4}>
                                {styling["Low"].icon}
                                Low
                                </SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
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
                        color: "text-yellow-700",
                        bg: "bg-yellow-700/10",
                        icon: <Wrench strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Resolved: {
                        color: "text-emerald-700",
                        bg: "bg-emerald-700/10",
                        icon: <ClipboardCheck strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Closed: {
                        color: "text-slate-700",
                        bg: "bg-slate-700/10",
                        icon: <CircleDot strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
                    },
                    Cancelled: {
                        color: "text-red-700",
                        bg: "bg-red-700/10",
                        icon: <CircleMinus strokeWidth={2} className="w-4 h-4 text-red-700" data-icon="inline-end"/>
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
                            Array.isArray(status.assignment) && status.assignment.length > 0 && status.status.id === 2 && (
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
        cell: ({row}) => {
            const ticket = row.original;
            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="data-[state=open]:bg-muted text-muted-foreground flex size-8" size="icon">
                            <EllipsisVertical/>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                        <DropdownMenuItem onSelect={() => nav(`/ticket/${ticket.ticketId}/details`)}>
                            <Eye className="w-4 h-4" data-icon="inline-start"/>
                            Details
                        </DropdownMenuItem>
                        {
                            [3, 4, 5, 6].includes(ticket.status.id) ?
                            null : 
                            <DropdownMenuItem onSelect={() => {
                                setTicket(ticket);
                                setOpenAssign(true);
                                console.log("Assigning ticket:", ticket);
                            }}>
                                <UserCog className="w-4 h-4" data-icon="inline-start"/>
                                Assign
                            </DropdownMenuItem>
                        }
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive"
                            onSelect={() => {
                                setTicket(ticket);
                                setDeleteOpen(true);
                            }}>
                            <Trash className="w-4 h-4" data-icon="inline-start"/>
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        }
    }
    ], []);

   


    useEffect(() => {
        fetchTickets();
    },[])

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                    <Tabs 
                            defaultValue="all-tickets" 
                            className="w-full flex-col justify-start gap-6 flex-1"
                            onValueChange={(value) => setActiveTicketStatus(value)}>
                            <div className="flex items-center justify-between px-4 lg:px-6">
                                <div className="flex flex-row gap-2">
                                    <label htmlFor="view-selector" className="sr-only">
                                        Ticket Types
                                    </label>
                                    {/* PLease update this accordingly */}
                                    <Select defaultValue="all-tickets" onValueChange={(value) => setActiveTicketStatus(value)}>  
                                        <SelectTrigger className="flex w-fit @4xl/main:hidden"
                                            size="sm"
                                            id="view-selector"
                                        >
                                            <SelectValue placeholder="Select Ticket Type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all-tickets">
                                                <File className="w-4 h-4" data-icon="inline-start"/>
                                                All Ticket
                                            </SelectItem>
                                            <SelectItem value="1">
                                                <MessageCircleQuestionMark className="w-4 h-4" data-icon="inline-start"/>
                                                Open
                                            </SelectItem>
                                            <SelectItem value="2">
                                                <UserCog className="w-4 h-4" data-icon="inline-start"/>
                                                Assigned
                                            </SelectItem>
                                            <SelectItem value="3">
                                                <Wrench className="w-4 h-4" data-icon="inline-start"/>
                                                Responded
                                            </SelectItem>
                                            <SelectItem value="4">
                                                <ClipboardCheck className="w-4 h-4" data-icon="inline-start"/>
                                                Resolved
                                            </SelectItem>
                                            <SelectItem value="5">
                                                <CircleDot className="w-4 h-4" data-icon="inline-start"/>
                                                Closed
                                            </SelectItem>
                                            <SelectItem value="6">
                                            <CircleMinus className="w-4 h-4" data-icon="inline-start"/>
                                                Cancelled
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <TabsList className="**:data-[slot=badge]:bg-muted-foreground/30 hidden **:data-[slot=badge]:size-5 **:data-[slot=badge]:rounded-full **:data-[slot=badge]:px-1 @4xl/main:flex">
                                        <TabsTrigger value="all-tickets" className="hover:cursor-pointer">
                                            <File className="w-4 h-4" data-icon="inline-start"/>
                                            All Ticket</TabsTrigger>
                                        <TabsTrigger value="1" className="hover:cursor-pointer">
                                            <MessageCircleQuestionMark className="w-4 h-4" data-icon="inline-start"/>
                                            Open</TabsTrigger>
                                        <TabsTrigger value="2" className="hover:cursor-pointer">
                                            <UserCog className="w-4 h-4" data-icon="inline-start"/>
                                            Assigned</TabsTrigger>
                                        <TabsTrigger value="3" className="hover:cursor-pointer">
                                            <Wrench className="w-4 h-4" data-icon="inline-start"/>
                                            Responded</TabsTrigger>
                                        <TabsTrigger value="4" className="hover:cursor-pointer">
                                            <ClipboardCheck className="w-4 h-4" data-icon="inline-start"/>
                                            Resolved</TabsTrigger>
                                        <TabsTrigger value="5" className="hover:cursor-pointer">
                                            <CircleDot className="w-4 h-4" data-icon="inline-start"/>
                                            Closed</TabsTrigger>
                                        <TabsTrigger value="6" className="hover:cursor-pointer">
                                            <CircleMinus className="w-4 h-4" data-icon="inline-start"/>
                                            Cancelled</TabsTrigger>
                                    </TabsList>
                                </div>
                                <Dialog open={open} onOpenChange={setOpen}>
                                <DialogTrigger asChild>
                                        <Button className="flex items-center gap-2 hover:cursor-pointer" size="sm">
                                            <Plus className="w-4 h-4" />
                                            <span className="hidden @4xl/main:inline">Add Ticket</span>
                                        </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-5xl">
                                  <AddTicket setOpen={setOpen} fetchTickets={fetchTickets}/>
                                </DialogContent>
                                </Dialog>
                            </div>
                            <TabsContent value={activeTicketStaus} className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6 justify-between">
                                <DataTables data={filterTicketByStatus} columns={columns} isLoading={isLoading} />
                            </TabsContent>
                        </Tabs>


                </div>
            </div>
            <DeleteTicket open={deleteOpen} setOpen={setDeleteOpen} ticket={ticket} fetchTickets={fetchTickets}/>
            {
                openAssign && 
                <AssignTicket open={openAssign} setOpen={setOpenAssign} ticket={ticket} fetchTicket={fetchTickets} assignedOfficer={ticket?.assigment} isDialogbox={true} />
            }
        </div>
    )
}

