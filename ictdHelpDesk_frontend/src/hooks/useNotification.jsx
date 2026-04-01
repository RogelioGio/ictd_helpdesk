import { echoInstance } from "@/echo";
import { AlertCircle, Bell, ChartNoAxesCombinedIcon, CircleMinus, ClipboardList, MessageSquare, Ticket, UserPlus, UserXIcon } from "lucide-react";
import { useEffect, useRef } from "react"
import { toast } from "sonner";


const notificationIcons = {
    NewCreatedTicket: Ticket,
    "Yourticket'sprioritylevelhasbeenupdated": ChartNoAxesCombinedIcon,
    StatusUpdated: ClipboardList,
    NewTicketAssignment: Ticket,
    Default: AlertCircle,
    RequestAssignment: UserPlus,
    RequestAssignmentRejected : UserXIcon,
    RequestAssignmentApproved: UserPlus,
    Tickethasbeencancelled: CircleMinus,
    NewRemark: MessageSquare
};


export const useNotification = (user) => {
    const isSubscribed = useRef(false);

    useEffect(()=> {
        if(!user || !user.id || isSubscribed.current) return;

        isSubscribed.current = true;

        const channelName = `App.Models.User.${user.id}`;
        
        echoInstance.private(channelName).notification((notification) => {
            const actionKey = notification.action.replace(/\s+/g, '');
            const IconComponent = notificationIcons[actionKey] || notificationIcons.Default
            // console.log("Notification action:", actionKey);
            toast(notification.action, {
                description: notification.message,
                icon: <IconComponent size={20} />  
            })


            if(notification.action === "New Created Ticket") {
                const event = new CustomEvent("new-ticket-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Your ticket's priority level has been updated" || notification.action === "Ticket Priority Updated") {
                const event = new CustomEvent("updated-priority-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Status Updated") {
                const event = new CustomEvent("status-updated-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "New Ticket Assignment" || notification.action === "Ticket status has been updated") {
                const event = new CustomEvent("new-assignment-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Request Assignment") {
                const event = new CustomEvent("request-assignment-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Request Assignment Rejected") {
                const event = new CustomEvent("request-assignment-rejected-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Request Assignment Approved") {
                const event = new CustomEvent("request-assignment-approved-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "Ticket has been cancelled") {
                const event = new CustomEvent("ticket-cancelled-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            } else if (notification.action === "New Remark") {
                const event = new CustomEvent("new-remark-notification", { detail: notification.remark });
                window.dispatchEvent(event);
            }
        });

        const ticketCancelledChannel = `ticket-cancelled-notification.${user.id}`;
        echoInstance.private(ticketCancelledChannel).listen('.ticket.cancelled', (data) => {
            console.log("Received ticket cancelled event:", data);
            const event = new CustomEvent("ticket-cancelled-notification", { detail: data.ticket });
            window.dispatchEvent(event);
        });
        const RespondedChannel = `ticket-responded.${user.id}`;
        echoInstance.private(RespondedChannel).listen('.ticket.responded', (data) => {
            console.log("Received ticket responded event:", data);
            const event = new CustomEvent("ticket-responded-notification", { detail: data.ticket });
            window.dispatchEvent(event);
        }); 
        const ResolvedChannel = `ticket-resolved.${user.id}`;
        echoInstance.private(ResolvedChannel).listen('.ticket.resolved', (data) => {
            console.log("Received ticket resolved event:", data);
            const event = new CustomEvent("ticket-resolved-notification", { detail: data.ticket });
            window.dispatchEvent(event);
        });
        const ClosedChannel = `ticket-closed.${user.id}`;
        echoInstance.private(ClosedChannel).listen('.ticket.closed', (data) => {
            console.log("Received ticket closed event:", data);
            const event = new CustomEvent("ticket-closed-notification", { detail: data.ticket });
            window.dispatchEvent(event);
        });

        if(user?.account_role_id === 3){
                const managerChannel = 'management-assignment-request-update';
                echoInstance.private(managerChannel).listen('.assignment.removed', (data) => {
                    console.log("Received assignment removed event:", data);
                    const event = new CustomEvent("assignment-removed-notification", { detail: data.ticket });
                    window.dispatchEvent(event);
                });
                
        }else if(user?.account_role_id === 5) {
                
                const RecentViewChannel = `user-recently-viewed-tickets.${user.id}`;
                echoInstance.private(RecentViewChannel).listen('.ticket.viewed', (data) => {
                    const event = new CustomEvent("recently-viewed-ticket-notification", { detail: data.ticket });
                    window.dispatchEvent(event);
                }); 
        }



        return () => {
            echoInstance.leave("management-assignment-request-update")
            echoInstance.leave(`ticket-cancelled-notification.${user.id}`)
            echoInstance.leave(`ticket-responded.${user.id}`)
            echoInstance.leave(`user-recently-viewed-tickets.${user.id}`)
            echoInstance.leave(`App.Models.User.${user.id}`);
            isSubscribed.current = false;
        }
    }, [user])
}
