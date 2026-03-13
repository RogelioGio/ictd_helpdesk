import { CircleDot, ClipboardCheck, MessageCircle, MessageCircleQuestion, UserCog, UserPlus, Wrench } from "lucide-react"
import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Sidebar, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuItem } from "../ui/sidebar"
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { differenceInDays, format, formatDistanceToNow } from "date-fns";
import { useAuth } from "@/contexts/AuthProvider";
import { useEffect } from "react";

const TicketTimeline = ({ isLoading, ticket, assignee, setOpenAssign, timeline = [], ...props}) => {
    // const activeStatuses = [
    //     { key: "Open", date: ticket?.created_at },
    //     { key: "Assigned", date: ticket?.assignmentDate },
    //     { key: "Responded", date: ticket?.respondedDate },
    //     { key: "Resolved", date: ticket?.dateResolved }, 
    //     { key: "Closed", date: ticket?.dateClosed },
    //     { key: "Cancelled", date: ticket?.dateCancelled }
    // ].filter(s => s.date && s.date !== "N/A");
    
    const statusStyling = {
        Open: {
            color: "text-blue-700",
            bg:"bg-blue-700/10",
            border: "border-blue-700",
            icon: <MessageCircleQuestion strokeWidth={2} className="size-6 text-blue-700" data-icon="inline-end"/>,
            text: "Open",
            subtext: "Ticket has been created"
        },
        Assigned: {
            color: "text-purple-700",
            bg: "bg-purple-700/10",
            border: "border-purple-700",
            icon: <UserCog strokeWidth={2} className="size-6 text-purple-700" data-icon="inline-end"/>,
            text: "Assigned",
            subtext: "Ticket has been assigned"
        },
        Responded: {
            color: "text-yellow-700",
            bg: "bg-yellow-700/10",
            border: "border-yellow-700",
            icon: <Wrench strokeWidth={2} className="size-6 text-yellow-700" data-icon="inline-end"/>,
            text: "Responded",
            subtext: "An officer has responded "
        },
        Resolved: {
            color: "text-emerald-700",
            bg: "bg-emerald-700/10",
            border: "border-emerald-700",
            icon: <ClipboardCheck strokeWidth={2} className="size-6 text-emerald-700" data-icon="inline-end"/>,
            text: "Resolved",
            subtext: "The issue in the ticket has been resolved"
        },
        Closed: {
            color: "text-slate-700",
            bg: "bg-slate-700/10",
            border: "border-slate-700",
            icon: <CircleDot strokeWidth={2} className="size-6" data-icon="inline-end"/>,
            text: "Closed",
            subtext: "Ticket has been closed."
        },
        Cancelled: {
            color: "text-red-700",
            bg: "bg-red-700/10",
            border: "border-red-700",
            icon: <CircleDot strokeWidth={2} className="size-6 text-red-700" data-icon="inline-end"/>,
            text: "Cancelled",
            subtext: "Ticket has been cancelled."
        }
    };

    return (
        <div className="h-full">
            <p className="text-sm text-slate-500 mb-4 font-medium">Ticket Timeline:</p>
            {
                isLoading ? 
                <div className="flex flex-col w-full">
                    {
                        Array(5).fill(0).map((_, index) => (
                            <div key={index} className="flex">
                                <div className="flex flex-col items-center mr-4">
                                    <Skeleton className="size-10 rounded-md"/>
                                    {
                                        index !== 4 && (
                                            <Skeleton className="w-px h-7 bg-slate-300"/>
                                        )
                                    }
                                </div>
                                <div className="flex flex-col items-start w-full">
                                    <Skeleton className="w-3/4 h-4 mb-2"/>
                                    <Skeleton className="w-2/6 h-3"/>
                                </div>
                            </div>
                        ))
                    }
                </div>
                :
                <div className="flex flex-col w-full">
                    {
                        timeline.map((item, index) => {
                            const styling = statusStyling[item.name];
                            if (!styling) return null;
                            return (
                                <div key={item.key} className="flex">
                                <div className="flex flex-col items-center mr-4">
                                    <div className={`size-12 flex shrink-0 items-center justify-center rounded-md ${styling.bg} border ${styling.border}`}>
                                        {styling.icon}
                                    </div>
                                    {/* Line only shows if there is a NEXT active status */}
                                    {index !== timeline.length - 1 && (
                                        <div className="w-0.5 h-7 bg-slate-500/50"/>
                                    )}
                                </div>
                                <div className="flex flex-col items-start w-full mt-1">
                                    <div className="flex flex-row items-center justify-between w-full">
                                        <p className={`font-medium ${styling.color}`}>{styling.text}</p>
                                    </div>
                                    <p className="text-xs text-slate-400">{differenceInDays(new Date(), item.created_at) >= 1 ? format(new Date(item.created_at), "MM/dd/yy, h:mm a") : formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</p>
                                </div>
                            </div>
                            )
                            })
                    }
                </div>
            }
        </div>
    )
}

export default TicketTimeline