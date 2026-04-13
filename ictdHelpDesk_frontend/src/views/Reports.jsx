import CancellationReport from "@/components/Reports/CancellationReport";
import IncidentDensity from "@/components/Reports/IncidentDensity";
import ServeiceStatisfaction from "@/components/Reports/ServiceStatisfaction";
import TicketSummary from "@/components/Reports/TIcketSummary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CircleMinus, LucideClipboardClock, Ticket, Wrench } from "lucide-react";

export default function Reports() {
    const tablist = [
        {
            icon: Ticket,
            reportName: "Ticket Volume",
            value: "ticketSummary",
            content: <TicketSummary/>
        },
        {
            icon: Wrench,
            reportName: "Service Satisfaction",
            value: "officerPerformance",
            content: <ServeiceStatisfaction/>
        },
        {
            icon: LucideClipboardClock,
            reportName: "Incident Density",
            value: "incidentDensity",
            content: <IncidentDensity/>
        },
        {
            icon: CircleMinus,
            reportName: "Cancellation Report",
            value: "cancellationRatio",
            content: <CancellationReport/>
        }

    ]

    return (
        <Tabs defaultValue="ticketSummary" className="w-full p-4 h-full flex flex-col">
           {/* Header */}
            <TabsList className="">
                {
                    tablist.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <TabsTrigger key={tab.value} value={tab.value}>
                                <div className="flex flex-row items-center gap-2">
                                    <Icon className="size-4"/>
                                    {tab.reportName}
                                </div>
                            </TabsTrigger>
                        )})
                }
            </TabsList>
            {
                tablist.map((tab) => {
                    return (
                        <TabsContent key={tab.value} value={tab.value} className="flex flex-col pt-4 flex-1 min-h-0">
                            {tab.content}
                        </TabsContent>
                    )})
            }
        </Tabs>
        // Content
    );
}
