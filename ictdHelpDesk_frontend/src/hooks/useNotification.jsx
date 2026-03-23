import { echoInstance } from "@/echo";
import { AlertCircle, Bell, Ticket } from "lucide-react";
import { useEffect, useRef } from "react"
import { toast } from "sonner";


const notificationIcons = {
    NewCreatedTicket: Ticket,
    UpdateStatus: Bell,
    Default: AlertCircle,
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
            console.log("Notification action:", actionKey);
            toast(notification.action, {
                description: notification.message,
                icon: <IconComponent size={20} />  
            })


            if(notification.action === "New Created Ticket") {
                const event = new CustomEvent("new-ticket-notification", { detail: notification.ticket });
                window.dispatchEvent(event);
            }
        });

        return () => {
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