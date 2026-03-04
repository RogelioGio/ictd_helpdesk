import { CircleDot, MessageCircle, MessageCircleQuestion, UserCog, UserPlus, Wrench } from "lucide-react"
import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Sidebar, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuItem } from "../ui/sidebar"
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthProvider";

const TicketAsignee = ({ isLoading, ticket, assignee, setOpenAssign, ...props}) => {
    const {user} = useAuth();
    const statusStyling = {
        Open: {
            color: "text-blue-700",
            bg:"bg-blue-700/10",
            icon: <MessageCircleQuestion strokeWidth={2} className="w-4 h-4 text-blue-700" data-icon="inline-end"/>
        },
        Assigned: {
            color: "text-purple-700",
            bg: "bg-purple-700/10",
            icon: <UserCog strokeWidth={2} className="w-4 h-4 text-purple-700" data-icon="inline-end"/>
        },
        Responded: {
            color: "text-emerald-700",
            bg: "bg-emerald-700/10",
            icon: <Wrench strokeWidth={2} className="w-4 h-4 text-emerald-700" data-icon="inline-end"/>
        },
        Closed: {
            color: "text-slate-700",
            bg: "bg-slate-700/10",
            icon: <CircleDot strokeWidth={2} className="w-4 h-4" data-icon="inline-end"/>
        }
    }; 

    return (
        <Sidebar {...props} className="h-full! min-h-0! relative space-y-5" variant="floating">
            <SidebarGroup className="space-y-2 p-4">
                <SidebarGroupLabel className="text-sm font-medium">Ticket Timeline</SidebarGroupLabel>
                <SidebarMenu className="">
                    {
                        isLoading ? 
                        Array.from({ length: 4 }).map((_, index) => (
                            <SidebarMenuItem className="p-2">
                                <div className="flex items-start gap-3">
                                    <Skeleton className="w-8 h-8 rounded-md" />
                                    <div>
                                        <Skeleton className="w-30 h-4" />
                                        <Skeleton className="w-20 h-3 mt-1" />
                                        
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        )) : <>
                        {
                            ticket.created_at && 
                            <SidebarMenuItem className="p-2">
                                <div className="flex items-start gap-3">
                                    <div className={`aspect-square w-8 h-8 flex items-center justify-center ${statusStyling["Open"]?.bg} rounded-md`}>
                                        {statusStyling["Open"]?.icon}
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-sm font-medium ${statusStyling["Open"]?.color}`}>Open</p>
                                        <div className="flex justify-between">
                                            <p className="text-xs text-slate-500">Ticket Opened:</p>
                                            <p className="text-xs text-slate-500">{format(ticket.created_at, "MMM dd, yyyy")}</p>
                                        </div>
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        }
                        {
                            ticket.assignmentDate &&
                            <SidebarMenuItem className="p-2">
                                <div className="flex items-start gap-3">
                                    <div className={`aspect-square w-8 h-8 flex items-center justify-center ${statusStyling["Assigned"]?.bg} rounded-md`}>
                                        {statusStyling["Assigned"]?.icon}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${statusStyling["Assigned"]?.color}`}>Assigned</p>
                                        <div className="flex justify-between">
                                            <p className="text-xs text-slate-500">Ticket Assigned:</p>
                                            <p className="text-xs text-slate-500">{format(ticket.assignmentDate, "MMM dd, yyyy")}</p>
                                        </div>
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        }
                        {
                            ticket.responded_at &&
                            <SidebarMenuItem className="p-2">
                                <div className="flex items-start gap-3">
                                    <div className="aspect-square w-8 h-8 flex items-center justify-center bg-slate-300 rounded-md">
                                        {statusStyling["Responded"]?.icon}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${statusStyling["Responded"]?.color}`}>Responded</p>
                                        <div className="flex justify-between">
                                            <p className="text-xs text-slate-500">Ticket Responded:</p>
                                            <p className="text-xs text-slate-500">{format(ticket.responded_at, "MMM dd, yyyy")}</p>
                                        </div>
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        }
                        {
                            ticket.closed_at &&
                            <SidebarMenuItem className="p-2">
                                <div className="flex items-start gap-3">
                                    <div className="aspect-square w-8 h-8 flex items-center justify-center bg-slate-300 rounded-md">
                                        {statusStyling["Closed"]?.icon}
                                    </div>
                                    <div>
                                        <p className={`text-sm font-medium ${statusStyling["Closed"]?.color}`}>Closed</p>
                                        <div className="flex justify-between">
                                            <p className="text-xs text-slate-500">Ticket Closed:</p>
                                            <p className="text-xs text-slate-500">{format(ticket.closed_at, "MMM dd, yyyy")}</p>
                                        </div>
                                    </div>
                                </div>
                            </SidebarMenuItem>
                        }
                        </>
                    }
                    
                </SidebarMenu>
            </SidebarGroup>
            <SidebarGroup className="space-y-2 p-4">
                <SidebarGroupLabel className="text-sm font-medium">Assigned Officers</SidebarGroupLabel>
                <SidebarMenu className="">
                    {
                        isLoading ?
                        Array.from({ length: 5 }).map((_, index) => (     
                            <div className="flex gap-2 p-2">
                                <Skeleton className="aspect-square w-8 h-8"> </Skeleton>
                                <div>
                                    <Skeleton className="w-30 h-4" />
                                    <Skeleton className="w-20 h-3 mt-1" />  
                                </div>
                            </div>
                        ))
                        : assignee.length > 0 ? assignee?.map((item, index) => (
                        <SidebarMenuItem key={index} className="p-2">
                            <div className="flex items-start gap-3">
                                <div className="aspect-square w-8 h-8 flex items-center justify-center bg-slate-300 rounded-md">
                                    <Wrench className="h-4 w-4 text-slate-800" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{item.name}</p>
                                    <p className="text-xs text-slate-500">{item.office_department_division?.name}</p>
                                </div>
                            </div>
                        </SidebarMenuItem>
                    )) : <div className="flex flex-col gap-2 justify-between items-center py-5">
                            <div className="aspect-square w-8 h-8 flex items-center justify-center bg-slate-300 rounded-md">
                                <UserCog className="h-4 w-4 text-slate-500" />
                            </div>
                            <p className="text-xs text-slate-500">No officers assigned yet.</p>
                        </div>}
                    <SidebarMenuItem>
                        {
                            user?.account_role_id == 4  && !ticket?.assignment?.some(a => a.id === user.id) ?
                            <Button disabled={isLoading} size="sm" className="w-full py-5" onClick={() => setOpenAssign(true)}>
                                <UserPlus className="w-4 h-4 mr-2" data-icon="inline-start"/>
                                Request Assignemt
                            </Button> :
                            user?.account_role_id == 1 && user?.account_role_id == 2 ?
                            <Button disabled={isLoading} variant="outline" size="sm" className="w-full py-5" onClick={() => setOpenAssign(true)}>
                                <UserPlus className="w-4 h-4 mr-2" data-icon="inline-start"/>
                                Assign Officer
                            </Button> : null
                        }
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
        </Sidebar>
    )
}

export default TicketAsignee