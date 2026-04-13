import { useEffect, useState } from "react";
import ContentTableAndReport from "./IncidentDensity/ContentTableAndReport";
import HeaderCard from "./IncidentDensity/HeaderCard";
import axiosClient from "@/AxiosClient";
import { Skeleton } from "../ui/skeleton";

const IncidentDensity = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);

    useEffect(() => {
        axiosClient.get('api/incident-density')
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
                </> :
                <>
                    <HeaderCard data={data}/>
                    <ContentTableAndReport data={data}/>
                </>
            }
        </div>
    );
};

export default IncidentDensity;
