
import axiosClient from "@/AxiosClient";
import DataTables from "@/components/CreateTicketUser/DataTable";
import SiteHeader from "@/components/CreateTicketUser/SiteHeader";
import SiteHero from "@/components/CreateTicketUser/SiteHero";
import { useEffect, useState } from "react";



export default function CreateTicketUsers() {
    const [isLoading, setIsLoading] = useState(false);
    const [tickets, setTickets] = useState([]);
    
    const fetchTickets = () => {
        setIsLoading(true); 
            axiosClient.get('api/tickets').then(({data}) => {
                setTickets(data.data);
                setIsLoading(false);
            }).catch(error => {            
                console.error('Error fetching tickets:', error);
                setIsLoading(false);
            });
    }
    useEffect(() => {
        fetchTickets();
    },[])
    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                <div className="flex flex-col pt-4 md:pt-6 flex-1 gap-10">
                    <SiteHeader />
                    <SiteHero fetchTickets={fetchTickets} />
                    <DataTables data={tickets} isLoading={isLoading}/>
                </div>
            </div>
        </div>
    )
}