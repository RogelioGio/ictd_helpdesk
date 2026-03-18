
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { SidebarTrigger } from "../ui/sidebar"
import { Circle, CircleChevronDownIcon, CircleDot, CircleEqual, ClipboardCheck, Contact, FileIcon, Flame, Loader, MonitorCog, OctagonAlert, Shield, ShieldUser, UserCog, Wrench } from "lucide-react";
import DataTable from "./DataTable";
import { useEffect } from "react";


const ResponderDetail = ({responder, isLoading}) => {

    return (
        <>
            <div className="py-2 px-4 border-b flex flex-row items-center gap-2">
                <SidebarTrigger/>
                <p className="font-medium text-xs">Responder Details</p>
            </div>
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                        {
                            !responder.id ? 
                            <div className="flex flex-row gap-3 items-center flex-1 justify-center">
                                <Loader className="animate-spin" size={40}/>
                                <div className="flex flex-col items-start">
                                    <p className="md:text-xl font-bold font-google">Loading Officer</p>
                                    <p className="font-google font-regular text-gray-400 text-xs">If this takes too long, please refresh the page.</p>
                                </div>
                            </div>
                            : 
                            <div className="flex flex-col px-6 justify-between gap-5 flex-1">
                                <div className="flex flex-row justify-between w-full items-center">
                                    <div className="flex flex-row gap-3 items-center w-2/5">
                                        <div>
                                            <Avatar className="size-16 border rounded-md ">
                                                <AvatarImage src={`https://api.dicebear.com/9.x/initials/svg?seed=${responder?.firstName} ${responder?.lastName}`} alt="User Profile" />
                                                <AvatarFallback>{responder?.username?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                        </div>
                                        <div >
                                            <p className="font-bold text-2xl">{responder?.firstName} {responder?.lastName}</p>
                                            <p className="text-sm text-slate-700">{responder?.designation}</p>
                                            <p className="text-xs text-slate-500">{responder?.office_department_division?.name} - {responder?.office_department_division?.officeCode}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-3/5">
                                        {
                                            ticketStatus?.map((status) => {
                                                const ticketCount = responder?.assigned_tickets?.filter(ticket => ticket.status.name === status.siteHeader)?.length || 0;
                                                return (
                                                    <div className="rounded-md w-full flex flex-row gap-2 ">
                                                        <div className={`size-10 rounded-md flex items-center justify-center ${status.color} ${status.border} border`}>
                                                            <status.icon className={`size-5 ${status.textColor}`}/>
                                                        </div>
                                                        <div className="flex flex-col items-start">
                                                            <p className="text-xs font-medium text-slate-500">{status.text}</p>
                                                            <p className="text-2xl font-bold">{ticketCount} <span className="text-xs font-thin">{ticketCount > 1 || ticketCount === 0 ? 'ticket' : 'tickets'}</span></p>
                                                        </div>
                                                    </div>
                                                )
                                            })
                                        }
                                    </div>
                                </div>
                                <DataTable assignedTickets={responder?.assigned_tickets} isloading={isLoading} />
                            </div>
                        }
                    </div>
                </div>
            </div>
        </>
    )
}

export default ResponderDetail

const ticketStatus = [
        {
            icon: FileIcon,
            text: "Total Tickets",
            siteHeader : "Active",
            userHeader : "Total Tickets",
            color: "bg-blue-500/50",
            textColor: "text-blue-800",
            border: "border-blue-500"
        },
        {
            icon: Wrench,
            text: "Responded Tickets",
            siteHeader : "Responded",
            userHeader : "Responded Tickets",
            color: "bg-green-500/50",
            textColor: "text-green-800",
            border: "border-green-500"
        },
        {
            icon: ClipboardCheck,
            text: "Resolved Tickets",
            siteHeader : "Resolved",
            userHeader : "Resolved Tickets",
            color: "bg-yellow-500/50",
            textColor: "text-yellow-800 ",
            border: "border-yellow-500"
        },
        {
            icon: CircleDot,
            text: "Closed Tickets",
            siteHeader : "Closed",
            userHeader : "Closed Tickets",
            color: "bg-slate-500/50",
            textColor: "text-slate-800",
            border: "border-slate-500"
        }
    ]

