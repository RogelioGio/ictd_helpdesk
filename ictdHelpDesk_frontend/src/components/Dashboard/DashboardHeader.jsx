import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge";
import { CircleMinus, ClockAlert, MonitorCog, Ticket, TrendingDown, TrendingUp } from "lucide-react";
import { use, useEffect, useState } from "react";
import axiosClient from "@/AxiosClient";
import { echoInstance } from "@/echo";
import { useAuth } from "@/contexts/AuthProvider";


const DashboardHeader = ({data}) => {
    const {user} = useAuth();
    const [dashboardHeaderData, setDashboardHeaderData] = useState({
        total_ticket: 0,
        ticket_volume_growth: 0,
    });
        useEffect(() => {
            if(data) {
                setDashboardHeaderData(data);
            }
        }, [data]);
        
        useEffect(() => {
            setDashboardHeaderData(dashboardHeaderData);
        }, [dashboardHeaderData]);

        useEffect(() => {
            if(!user || !user.id) return;
            const channel = "dashboard-manager-realtime";
            echoInstance.private(channel).listen(".ticket.created", (event) => {
                console.log("Received TicketCreated event:", event);
                setDashboardHeaderData((prevData) => ({
                    ...prevData,
                    total_ticket: event.total_ticket,
                    ticket_volume_growth: event.ticket_volume_growth,
                }));
            });
        },[user]);

    return (
        <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
            <Card className="@container/card">
                <CardHeader>
                <CardDescription>
                    Total Tickets
                </CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl flex flex-row gap-2 items-center">
                    <div className="bg-slate-700/10 size-12 rounded-md flex items-center justify-center">
                        <Ticket className="size-8" />
                    </div>
                    {dashboardHeaderData.total_ticket || 0}<span className="font-thin text-sm">tickets</span>
                </CardTitle>
                <CardAction>
                    <Badge variant="outline">
                    {
                        dashboardHeaderData.ticket_volume_growth >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />
                    }
                    {dashboardHeaderData.ticket_volume_growth >= 0 ? `+${dashboardHeaderData.ticket_volume_growth}%` : `${dashboardHeaderData.ticket_volume_growth}%`}
                    </Badge>
                </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                    <div className="line-clamp-1 flex gap-2 font-medium">
                        {dashboardHeaderData.ticket_volume_growth >= 0 ? 'Increase' : 'Decrease'} of ticket volume growth {dashboardHeaderData.ticket_volume_growth >= 0 ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                    </div>
                    <div className="text-muted-foreground text-xs">
                        Data compared to the previous day
                    </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                <CardDescription>Service Satisfaction</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                    <div className="bg-slate-700/10 size-12 rounded-md flex items-center justify-center">
                        <MonitorCog className="size-8" />
                    </div>
                </CardTitle>
                <CardAction>
                    <Badge variant="outline">
                    <TrendingUp className="size-4"  />
                    +12.5%
                    </Badge>
                </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                    Trending up this month <TrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground text-xs">
                    Data accumulated from all activities resolved
                </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                <CardDescription>Backlog Activites</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                    <div className="bg-slate-700/10 size-12 rounded-md flex items-center justify-center">
                        <ClockAlert className="size-8" />
                    </div>
                </CardTitle>
                <CardAction>
                    <Badge variant="outline">
                    <TrendingUp className="size-4"  />
                    +12.5%
                    </Badge>
                </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                    Trending up this month <TrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground text-xs">
                    Data are from resolved and not closed tickets 
                </div>
                </CardFooter>
            </Card>
            <Card className="@container/card">
                <CardHeader>
                <CardDescription>Cancellation Percentage</CardDescription>
                <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                    <div className="bg-slate-700/10 size-12 rounded-md flex items-center justify-center">
                        <CircleMinus className="size-8" />
                    </div>
                </CardTitle>
                <CardAction>
                    <Badge variant="outline">
                    <TrendingUp className="size-4"  />
                    +12.5%
                    </Badge>
                </CardAction>
                </CardHeader>
                <CardFooter className="flex-col items-start gap-1.5 text-sm">
                <div className="line-clamp-1 flex gap-2 font-medium">
                    Trending up this month <TrendingUp className="size-4" />
                </div>
                <div className="text-muted-foreground text-xs">
                    Data accumulated from all activities that are cancelled
                </div>
                </CardFooter>
            </Card>
        </div>    
    )
}

export default DashboardHeader;
