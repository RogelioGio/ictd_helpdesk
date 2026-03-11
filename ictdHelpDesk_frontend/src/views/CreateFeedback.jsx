import axiosClient from "@/AxiosClient";
import FeedbackForm from "@/components/CreateFeedback/FeedbackForm";
import FeedbackHeader from "@/components/CreateFeedback/FeedbackHeader";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

export default function CreateFeedback() {
    const {ticketId} = useParams()
    const [ticket, setTicket] = useState({})

    const getTicket = (ticketId) => {
        if(ticketId === "null") return
        axiosClient.get(`api/tickets/${ticketId}`)
        .then(({data}) => {
            setTicket(data.data)
        })
        .catch((error) => {
            console.error('Error fetching ticket:', error);
            toast.error("Failed to fetch ticket details. Please try again later.")
        })}

    useEffect(() => {
        getTicket(ticketId)
    }, [])

    return (
       <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                <div className="flex flex-col pt-4 md:pt-6 flex-1">
                    <FeedbackHeader ticket={ticket}/>
                    <FeedbackForm ticket={ticket}/>
                </div>
            </div>
        </div>
    )
}