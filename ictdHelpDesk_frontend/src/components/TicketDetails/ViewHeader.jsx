import { useNavigate } from "react-router-dom";
import axiosClient from "@/AxiosClient"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Archive, ArrowLeft, ArrowUpFromLine, CircleChevronDown, CircleDot, CircleEqualIcon, ClipboardCheck, EllipsisVertical, FileCheck, Flame, MessageCircle, MessageCircleQuestion, OctagonAlert, Pencil, Trash, UserCog, Wrench } from "lucide-react"
import { use, useEffect, useState } from "react"
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthProvider";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";
import { toast } from "sonner";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import TicketDropdownActions from "./TicketDropdownActions";

const ViewHeader = ({id, ticket, udpateCriticality, isLoading, getTicket, openResolve}) => {
    const nav = useNavigate();
    const {user, accountRole} = useAuth();
    const [responding, setResponding] = useState(false);
    const [resolving, setResolving] = useState(false);
    const [closing, setClosing] = useState(false);

    const handleChange = (value) => {
        requestAnimationFrame(() => {
            udpateCriticality(id, value);
        });
    }

    const backNavigation = {
        SystemAdmin: {
            fromTicketDetails: "/ticketmanagement",
        },
        Manager: -1,
        Officer: -1,
        User: "/ticket"
    }

    const handleResponded = (id) => {
        setResponding(true)
        toast.promise(axiosClient.patch(`api/tickets/${id}/responded`) , {
            loading: "Updating ticket status...",
            success: () => {
                setResponding(false)
                getTicket(ticket.ticketId)
                return "Ticket marked as responded."
            },
            error: "Failed to update ticket status. Please try again."
        })
    }

    const handleResolving = (id) => {
        setResolving(true)

        toast.promise(axiosClient.patch(`api/tickets/${id}/resolve`) , {
            loading: "Updating ticket status...",
            success: () => {                
                setResolving(false)
                getTicket(ticket.ticketId)
                return "Ticket marked as resolved."
            },
            error: "Failed to update ticket status. Please try again."
        })
    }

    const handleClose = (id) => {
        setClosing(true)
        toast.promise(axiosClient.patch(`api/tickets/${id}/close`) , {
            loading: "Updating ticket status...",
            success: () => {
                setClosing(false)
                getTicket(ticket.ticketId)
                return "Ticket closed successfully."
            },
            error: "Failed to update ticket status. Please try again."
        })
    }

    const statusStyling = {
        Open: {
            color: "text-blue-700",
            bg:"bg-blue-700/10",
            border: "border-blue-700",
            icon: <MessageCircleQuestion strokeWidth={2} className="w-24 h-24" data-icon="inline-end"/>
        },
        Assigned: {
            color: "text-purple-700",
            bg: "bg-purple-700/10",
            border: "border-purple-700",
            icon: <UserCog strokeWidth={2} className="w-24 h-24" data-icon="inline-end"/>
        },
        Responded: {
            color: "text-yellow-700",
            bg: "bg-yellow-700/10",
            border: "border-yellow-700",
            icon: <Wrench strokeWidth={2} className="w-24 h-24" data-icon="inline-end"/>
        },
        Resolved: {
            color: "text-emerald-700",
            bg: "bg-emerald-700/10",
            border: "border-emerald-700",
            icon: <ClipboardCheck strokeWidth={2} className="w-24 h-24" data-icon="inline-end"/>
        },
        Closed: {
            color: "text-slate-700",
            border: "border-slate-700",
            icon: <CircleDot strokeWidth={2} className="w-24 h-24" data-icon="inline-end"/>,
            bg: "bg-slate-700/10"
        }
    }; 
    const Criticality = {
            Critical: {
                icon: <Flame strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                bigIcon: <Flame strokeWidth={2} className="w-6 h-6" data-icon="inline-end"/>,
                color: "text-red-500",
                bg: "bg-red-500/10",
                border: "border-red-500"
            },
            High: {
                icon: <OctagonAlert strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                bigIcon: <OctagonAlert strokeWidth={2} className="w-6 h-6" data-icon="inline-end"/>,
                color: "text-yellow-700",
                bg: "bg-yellow-700/10",
                border: "border-yellow-700"
            },
            Medium: {
                icon: <CircleEqualIcon strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                bigIcon: <CircleEqualIcon strokeWidth={2} className="w-6 h-6" data-icon="inline-end"/>,
                color: "text-green-500",
                bg: "bg-green-500/10",
                border: "border-green-500"
            },
            Low: {
                icon: <CircleChevronDown strokeWidth={2} className="w-4 h-4" data-icon="inline-start"/>,
                bigIcon: <CircleChevronDown strokeWidth={2} className="w-6 h-6" data-icon="inline-end"/>,
                color: "text-slate-500",
                bg: "bg-slate-500/10",
                border: "border-slate-500"

            }
        };
    return (
        <div className="flex flex-row px-4">
                {
                    user?.account_role_id == 4 ? null : 
                    <Button variant="outline" size="icon" onClick={() => nav(backNavigation[accountRole]?.fromTicketDetails || -1)}>
                        <ArrowLeft className="w-4 h-4" data-icon="inline-start"/>
                    </Button>
                }
                <div className="pl-4 flex flex-row justify-between flex-1 mb-4">
                    {
                        isLoading ? 
                        <div className="space-y-1.5">
                            <div className="flex flex-row gap-1.5 items-center">
                                <Skeleton className="w-xl h-8" />
                            </div>
                            <Skeleton className="w-48 h-4" />
                        </div>
                        : <>
                        <div className="flex flex-row justify-between w-full items-center">
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-row gap-2 items-center">
                                        <div className="flex flex-row gap-1 items-center">
                                            <p className="font-bold text-2xl">{ticket?.activitySpecification?.name}</p>
                                            <p className="text-sm text-slate-500">- {ticket?.activity?.name}</p>
                                        </div>
                                        <div className={`gap-1 flex flex-row`}>
                                            <Badge variant="outline" className={`${statusStyling[ticket?.status?.name]?.bg || "bg-slate-700/10"} ${statusStyling[ticket?.status?.name]?.color || "text-slate-700"}`}>
                                            {statusStyling[ticket?.status?.name]?.icon}
                                            {ticket?.status?.name}
                                            </Badge>
                                        </div>
                                </div>
                                <p className="text-xs text-slate-500">#{ticket?.ticketId}</p>
                            </div>
                            <div className="flex flex-row gap-2 items-center">
                                {
                                    accountRole === "SystemAdmin" ?
                                        <>
                                            {
                                                ticket?.status?.name === "Assigned" ?
                                                <Button variant="outline" size="lg" onClick={() => handleResponded(ticket?.id)} disabled={responding}>
                                                    <Wrench className=""/>
                                                    Mark as Responded
                                                </Button>
                                                : ticket?.status?.name === "Responded" ?
                                                <div className="px-4 flex flex-row gap-5">
                                                    <div className="flex flex-col justify-end items-end">
                                                        <p className="text-sm text-slate-500 font-medium">Reponse Time</p>
                                                        <p className="font-bold">{
                                                            differenceInDays(new Date(), new Date(ticket?.timeline.find(item => item.name === "Responded")?.created_at || null)) > 0 ?
                                                            format(new Date(ticket?.timeline.find(item => item.name === "Responded")?.created_at || null), "MMMM dd yyyy") :
                                                            formatDistanceToNow(new Date(ticket?.timeline.find(item => item.name === "Responded")?.created_at || null), { addSuffix: true })
                                                        }
                                                        </p>
                                                    </div>
                                                    <div className={`border ${statusStyling["Responded"].border} ${statusStyling["Responded"]?.bg || "bg-slate-700/10"} ${statusStyling["Responded"]?.color || "text-slate-700 border "} w-12 h-12 rounded-md flex items-center justify-center`}>
                                                        <Wrench className="w-6 h-6" data-icon="inline-end"/>
                                                    </div>      
                                                </div> : null
                                            }
                                            {
                                                ticket?.status?.name === "Open" ||  ticket?.status?.name === "Assigned" ?
                                                <Select onValueChange={handleChange} defaultValue={ticket?.priority?.id ? ticket?.priority?.id : undefined} >
                                                        <SelectTrigger className="flex flex-row w-50 p-2">
                                                            <SelectValue placeholder="Assign Priority Level" className="flex flex-row"/>
                                                        </SelectTrigger>
                                                        <SelectContent align="end">
                                                        <SelectGroup>
                                                            <SelectLabel>Set Priority</SelectLabel>
                                                            <SelectItem value={1}> 
                                                                {Criticality["Critical"].icon}
                                                                Critical
                                                                </SelectItem>
                                                            <SelectItem value={2}>
                                                                {Criticality["High"].icon}
                                                                High
                                                                </SelectItem>
                                                            <SelectItem value={3}>
                                                                {Criticality["Medium"].icon}
                                                                Medium
                                                                </SelectItem>
                                                            <SelectItem value={4}>
                                                                {Criticality["Low"].icon}
                                                                Low
                                                                </SelectItem>
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                                : <div className="px-4 flex flex-row gap-5">
                                                    <div className="flex flex-col justify-end items-end">
                                                        <p className="text-sm text-slate-500 font-medium">Ticket Priority</p>
                                                        <p className="font-bold">{ticket.priority.name}</p>
                                                    </div>
                                                    <div className={`${Criticality[ticket.priority.name]?.bg || "bg-slate-700/10"} ${Criticality[ticket.priority.name]?.color || "text-slate-700"} w-12 h-12 rounded-md flex items-center justify-center border ${Criticality[ticket.priority.name]?.border || "border-slate-700"}`}>
                                                        {Criticality[ticket.priority.name]?.bigIcon}
                                                    </div>      
                                                </div>
                                            }
                                            {
                                                ticket?.status?.name === "Responded" ?
                                                <Button variant="outline" size="lg" onClick={() => openResolve(true)} disabled={resolving}>
                                                    <ClipboardCheck className=""/>
                                                    Mark as Resolved
                                                </Button>
                                                : ticket?.status?.name === "Resolved" ?
                                                <Button variant="outline" size="lg" onClick={() => nav(`/ticket/${ticket?.ticketId}/details/leave_feedback`)}>
                                                    <CircleDot className=""/>
                                                    Close Ticket
                                                </Button> : null
                                            }
                                        <TicketDropdownActions accountrole={accountRole}/> 
                                        </>
                                    : null
                                }




                                {/* disabled={ticketStatus === "Closed" || ticketStatus === "Cancelled"} */}
                                {/* {
                                    (accountRole === "System Admin" || accountRole === "Officer") && [3].includes(ticket?.status.id) ?
                                    <div className="flex flex-row gap-5 items-center">
                                        <Button variant="outline" size="lg" onClick={() => openResolve(true)} disabled={resolving}>
                                            <ClipboardCheck className=""/>
                                            Mark as Resolved
                                        </Button>
                                        <div className="px-4 flex flex-row gap-5">
                                            <div className="flex flex-col justify-end items-end">
                                                <p className="text-sm text-slate-500 font-medium">Ticket Priority</p>
                                                <p className="font-bold">{ticket.priority.name}</p>
                                            </div>
                                            <div className={`${Criticality[ticket.priority.name]?.bg || "bg-slate-700/10"} ${Criticality[ticket.priority.name]?.color || "text-slate-700"} w-12 h-12 rounded-md flex items-center justify-center border ${Criticality[ticket.priority.name]?.border || "border-slate-700"}`}>
                                                {Criticality[ticket.priority.name]?.bigIcon}
                                            </div>      
                                        </div>
                                    </div>
                                    :null
                                } */}
                                {/* {
                                    (accountRole === "System Admin" || accountRole === "User") && [4].includes(ticket?.status.id)  ?
                                    <>
                                        {
                                            !ticket?.feedback?.id ?
                                            <Button size="lg" onClick = {()=> nav(`/ticket/${ticket?.ticketId}/details/leave_feedback`)} disabled={closing}>
                                                <MessageCircle/>
                                                Leave Feedback
                                            </Button>
                                            : null
                                        }
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <span className="inline-block w-fit">
                                                    <Button variant="outline" size="lg" onClick={() => handleClose(ticket?.id)} disabled={!ticket?.feedback?.id || closing}>
                                                        <CircleDot className=""/>
                                                        Close Ticket
                                                    </Button>
                                                </span>
                                            </TooltipTrigger>
                                            <TooltipContent side={"bottom"}>
                                                Please create feedback first before closing the ticket
                                            </TooltipContent>
                                        </Tooltip>
                                    </>
                                    : (accountRole === "System Admin" || accountRole === "User") && ticket?.status.id === 2 ?
                                    <Button variant="outline" size="lg" onClick={() => handleResponded(ticket?.id)} disabled={responding}>
                                        <Wrench className=""/>
                                        Mark as Responded
                                    </Button>
                                    : (accountRole === "System Admin" || accountRole === "User") && ticket?.status.id === 3 ?
                                    <div className="px-4 flex flex-row gap-5">
                                        <div className="flex flex-col justify-end items-end">
                                            <p className="text-sm text-slate-500 font-medium">Reponse Time</p>
                                            <p className="font-bold">{format(new Date(ticket?.respondedDate), "MMMM dd yyyy, hh:mm a")}</p>
                                            <p className="text-xs text-slate-500">
                                                {formatDistanceToNow(new Date(ticket?.respondedDate), { addSuffix: true })}
                                            </p>
                                        </div>
                                        <div className={`${statusStyling["Responded"]?.bg || "bg-slate-700/10"} ${statusStyling["Responded"]?.color || "text-slate-700"} w-12 h-12 rounded-md flex items-center justify-center`}>
                                            <Wrench className="w-6 h-6" data-icon="inline-end"/>
                                        </div>      
                                    </div>
                                    : null
                                } */}
                                {/* {
                                    accountRole === "System Admin" || accountRole === "Manager" ?
                                        [3, 4, 5, 6].includes(ticket.status.id) ?
                                        <div className="px-4 flex flex-row gap-5">
                                            <div className="flex flex-col justify-end items-end">
                                                <p className="text-sm text-slate-500 font-medium">Ticket Priority</p>
                                                <p className="font-bold">{ticket.priority.name}</p>
                                            </div>
                                            <div className={`${Criticality[ticket.priority.name]?.bg || "bg-slate-700/10"} ${Criticality[ticket.priority.name]?.color || "text-slate-700"} w-12 h-12 rounded-md flex items-center justify-center border ${Criticality[ticket.priority.name]?.border || "border-slate-700"}`}>
                                                {Criticality[ticket.priority.name]?.bigIcon}
                                            </div>      
                                        </div>
                                        :
                                        <Select onValueChange={handleChange} defaultValue={ticketPriority?.id ? ticketPriority?.id : undefined} >
                                            <SelectTrigger className="flex flex-row w-50 p-2">
                                                <SelectValue placeholder="Assign Priority Level" className="flex flex-row"/>
                                            </SelectTrigger>
                                            <SelectContent align="end">
                                            <SelectGroup>
                                                <SelectLabel>Set Priority</SelectLabel>
                                                <SelectItem value={1}> 
                                                    {Criticality["Critical"].icon}
                                                    Critical
                                                    </SelectItem>
                                                <SelectItem value={2}>
                                                    {Criticality["High"].icon}
                                                    High
                                                    </SelectItem>
                                                <SelectItem value={3}>
                                                    {Criticality["Medium"].icon}
                                                    Medium
                                                    </SelectItem>
                                                <SelectItem value={4}>
                                                    {Criticality["Low"].icon}
                                                    Low
                                                    </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                        </Select>
                                    : null
                                } */}
                            </div>
                        </div>
                        </>
                    }
                </div>
            </div>
    );
}

export default ViewHeader;