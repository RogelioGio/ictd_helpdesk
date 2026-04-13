
import axiosClient from "@/AxiosClient";
import ContentTablesAndReports from "./TicketSummary/ContentTablesAndReports";
import HeaderCards from "./TicketSummary/HeaderCards";
import { useEffect, useState } from "react";
import { Skeleton } from "../ui/skeleton";

const TicketSummary = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState({});
    useEffect(() => {
        axiosClient.get('api/ticket-summary')
            .then(({data}) => {
                setLoading(false)
                setData(data.data);
            })
            .catch(() => setLoading(false));
    },[])
    
    
    return (
        <div className="flex flex-col gap-4 h-full min-h-0 max-h-full flex-1">
            {
                loading ? 
                <>
                    <Skeleton className="h-55 w-full rounded-md"/>
                    <Skeleton className="flex-1 w-full rounded-md"/>
                </>
                :
                <>
                    <HeaderCards data={data}/>
                    <div className="flex-1 min-h-0 flex flex-col">
                        <ContentTablesAndReports data={data}/>
                    </div> 
                </>
            }
        </div>
    );
}

export default TicketSummary;