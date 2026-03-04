import { CircleChevronDown, CircleDot, CircleEqual, FileIcon, Flame, icons, MessageCircle, MessageCircleQuestionMark, OctagonAlert, UserCog, Wrench } from "lucide-react";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./ui/sidebar";
import { format, formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import axiosClient from "@/AxiosClient";
import { useAuth } from "@/contexts/AuthProvider";
import { useNavigate, useParams } from "react-router-dom";

const ActiveTicketSidebar = ({...props}) => {
    const [tickets, setTickets] = useState([]);
    const nav = useNavigate();
    const { ticketId } = useParams()
    const {user} = useAuth();
    
    useEffect(() => {
        const fetchTickets = () => {
            axiosClient.get('/api/tickets')
                .then(({data}) => {
                    setTickets(data.data);
                })
                .catch(error => {
                    console.error("Failed to fetch tickets:", error);
                });
        }
        fetchTickets();
    }, [ticketId, nav]);

    const ticketStatus = [
        {
            icon: <FileIcon className=""/>,
            text: "All Tickets"
        },
        {
            icon: <MessageCircleQuestionMark className=""/>,
            text: "Open"
        },
        {
            icon: <UserCog className=""/>,
            text: "Assigned"
        },
        {
            icon: <Wrench className=""/>,
            text: "Responded"
        },
        {
            icon: <CircleDot className=""/>,
            text: "Closed"
        }
    ]
    const priorityColors = {
        1: "bg-red-500/10 text-red-500",
        2: "bg-yellow-500/10 text-yellow-500",
        3: "bg-green-500/10 text-green-500"
    }

    const logout = () => {
        axiosClient.post('/api/logout')
            .then(response => {
                window.location.href = '/login';
            })
            .catch(error => {
                console.error("Logout failed:", error);
            });
    }
    return (
        <Sidebar 
            collapsible="icon"
            className="overflow-hidden *:data-[sidebar=sidebar]:flex-row flex"
        >
            <Sidebar collapsible="none" className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                        <SidebarMenuButton size="lg" className="md:h-8 md:p-0">
                            <div className="rounded-md bg-gray-200/80 p-2 flex items-center justify-center size-8">
                                <Wrench className="h-6 w-6"/>
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate text-xs font-normal font-google">Land Registration Authority</span>
                                <span className=" truncate font-google font-bold text-lg">IT Service Desk</span>
                            </div>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent className="px-1.5 md:px-0">
                            <SidebarMenu>
                                {
                                    ticketStatus.map((item, index) => (
                                        <SidebarMenuItem key={index}>
                                            <SidebarMenuButton tooltip={{children: item.text, hidden:false}} className="px-2.5 md:px-2">
                                                {item.icon}
                                                <span>{item.text}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))
                                }
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>

            <Sidebar collapsible="none" className="hidden flex-1 md:flex">
                <SidebarHeader className="p-4 border-b">
                    
                </SidebarHeader>
                <SidebarGroupContent>
                    {
                        // Array.from({length: 5}).map((_, index) => (
                        //     <div
                        //         href="#"
                        //         key={index}
                        //         className="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                                
                        //         <div className="flex w-full items-center gap-2">
                        //             <span>Hello</span>{" "}
                        //         </div>
                        //         <span className="font-medium"></span>
                        //         <span className="line-clamp-2 w-65 text-xs whitespace-break-spaces">
                                    
                        //         </span>
                                
                        //     </div>
                        // ))
                        tickets.map((ticket, index) => (
                            <TicketSlot key={index} ticket={ticket}/>
                        ))
                    }
                </SidebarGroupContent>
                <SidebarFooter>
                    <Button variant="outline" size="sm" className="w-full" onClick={logout}>
                        Logout
                    </Button>
                </SidebarFooter>
            </Sidebar>
        </Sidebar>
    );
}

export default ActiveTicketSidebar;


const TicketSlot = ({ticket, setTicketId}) => {
    const nav = useNavigate();
    const ticketStatusStyling = {
        Open: {
            color: "text-blue-700",
            bg:"bg-blue-700/10",
            icon: MessageCircleQuestionMark
        },
        Assigned: {
            color: "text-purple-700",
            bg: "bg-purple-700/10",
            icon: UserCog
        },
        Responded: {
            color: "text-emerald-700",
            bg: "bg-emerald-700/10",
            icon: Wrench
        },
        Closed: {
            color: "text-slate-700",
            bg: "bg-slate-700/10",
            icon: CircleDot
        }
    };
    const priorityStyling = {
        Critical: {
            icon: Flame
        },
        High: {
            icon: OctagonAlert
        },
        Medium: {
            icon: CircleEqual
        },
        Low: {
            icon: CircleChevronDown
        }
    }
    
    if(!ticket) return null;
    const statusStyle = ticketStatusStyling[ticket.status?.name] || {};
    
    return (
        <div className="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" onClick={()=> nav(`/ticket/${ticket.ticketId}/details`)}>
            <div className="flex flex-col w-full gap-4">
                <div className="flex flex-row items-center justify-between w-full">
                    <p className="text-xs text-slate-500">{ticket.requester?.name}</p>
                    <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(ticket.created_at), "MMM dd, yyyy - hh:mm a")}</p>
                </div>
                <div className="flex flex-col gap-3">
                    <div className="flex flex-row justify-between">
                        <div>    
                            <Badge variant="outline" className={`${statusStyle.color || ''} ${statusStyle.bg || ''}`}>
                                <statusStyle.icon className={`h-3 w-3 ${statusStyle.color}`} />
                                {ticket.status?.name}
                            </Badge>
                        </div>
                        <div className="flex flex-row text-xs items-center gap-2 text-slate-500">
                            {
                                ticket.priority?.name === "No Critical Level" ? null : (
                                    <>
                                        <Flame className="h-5 w-5 text-slate-500"/>
                                        {ticket.priority?.name}
                                    </>
                                )
                            }
                        </div>
                    </div>
                    <div>
                        <p className="font-medium">{ticket.activitySpecification?.name}</p>
                        <p className="font-light text-slate-500">{ticket.activity?.name}</p>
                    </div>
                </div>
            </div>
        </div>
    )
}