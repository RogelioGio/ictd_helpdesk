import { echoInstance } from "@/echo";
import { AlertCircle, Bell, ChartNoAxesCombinedIcon, ClipboardList, Ticket, UserPlus, UserXIcon } from "lucide-react";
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
    RequestAssignmentApproved: UserPlus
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
            }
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
            echoInstance.leave(`App.Models.User.${user.id}`);
            isSubscribed.current = false;
        }
    }, [user])
}

    // useEffect(() => {
    //     if (!user) return;
        
    //     const channelName = `App.Models.User.${user.id}`;
    //     // const channelName = `ticket.${user.account_role_id}`
    //     const channel = echoInstance.private(channelName);

    //     echoInstance.private(channelName).notification((notification) => {
    //         console.log("Received notification:", notification);
    //         toast(notification.message, {
    //             description: "You have a new notification.",
    //             duration: 5000,
    //         });
    //     })
        
    //     return () => {
    //         echoInstance.leave(channelName);
    //     };
    // }, [user?.id])