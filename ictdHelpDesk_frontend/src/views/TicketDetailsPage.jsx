import axiosClient from "@/AxiosClient"
import SidebarTicketAsignee from "@/components/TicketDetails/SidebarTicketAsignee"
import TicketDescriptionFindingResolution from "@/components/TicketDetails/TicketDescriptionFIndingResolution"
import TicketSpecificDetails from "@/components/TicketDetails/TicketSpecificDetails"
import ViewHeader from "@/components/TicketDetails/ViewHeader"
import AssignTicket from "@/components/TicketManagement/AssignTicket"
import DeleteTicket from "@/components/TicketManagement/DeleteTicket"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { format, formatDistanceToNow, formatDistanceToNowStrict, set } from "date-fns"
import { ArrowLeft } from "lucide-react"
import { useCallback, useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { toast } from "sonner"
import { array } from "yup"

export default function TicketDetailsPage() {
    const {ticketId} = useParams()
    const [ticket, setTicket] = useState({})
    const [isLoading, setIsLoading] = useState(true)
    const [openAssign, setOpenAssign] = useState(false)
    const [openDelete, setOpenDelete] = useState(false);

    const getTicket = (ticketId) => {
        console.log("Fetching ticket with ID:", ticketId);
        setIsLoading(true);
        if(ticketId === "null") return
        axiosClient.get(`api/tickets/${ticketId}`)
        .then(({data}) => {
            setTicket(data.data)
            setIsLoading(false)
        })
        .catch((error) => {
            console.error('Error fetching ticket:', error);
            toast.error("Failed to fetch ticket details. Please try again later.")
        })}

    const updateTicketCriticalLevel = useCallback((ticket, criticalLevel) => {
            setTicket(prev => ({...prev, priority: {id: criticalLevel}}));
        axiosClient.patch(`api/tickets/${ticket}/priority`, { priority_id: criticalLevel })
            .catch(error => {
                setTicket(prev => ({...prev, priority: {id: prev.priority.id}}));
                console.error('Error. Rolling back to snapshot...', error);
                toast.error("Failed to update critical level. Please try again.");
            });
    }, [])

    useEffect(() => {
        getTicket(ticketId);
    },[ticketId])

    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                <div className="flex flex-col pt-4 md:pt-6 flex-1">
                    <ViewHeader 
                                id={ticket.id}
                                ticketSpecification={ticket.activitySpecification?.name}
                                ticketId={ticket.ticketId}
                                ticketActivity={ticket.activity?.name}
                                ticketStatus={ticket.status?.name}
                                ticketPriority={ticket.priority}
                                udpateCriticality={updateTicketCriticalLevel}
                                setOpenDelete={setOpenDelete}
                                isLoading={isLoading}
                                ticket={ticket}
                                />                   
                        <SidebarProvider
                        style={{"--sidebar-width": "19rem",}}
                        className="flex-1 min-h-0 relative items-stretch">
                        <SidebarInset className="w-full flex-1 min-w-0 rounded-bl-xl flex">
                            {/* Should be in a component will be change later */}
                            
                            <TicketSpecificDetails ticket={ticket} isLoading={isLoading}/>
                            <TicketDescriptionFindingResolution ticket={ticket} isLoading={isLoading}/>
                        </SidebarInset>
                        <SidebarTicketAsignee assignee={ticket?.assignment} ticket={ticket} isLoading={isLoading} setOpenAssign={setOpenAssign}/>
                    </SidebarProvider>
                </div>
            </div>

            <AssignTicket open={openAssign} setOpen={setOpenAssign} ticket={ticket} assignedOfficer={ticket.assignment} refreshTicket={getTicket}/>
            <DeleteTicket open={openDelete} setOpen={setOpenDelete} ticket={ticket} />
        </div>
    )
}