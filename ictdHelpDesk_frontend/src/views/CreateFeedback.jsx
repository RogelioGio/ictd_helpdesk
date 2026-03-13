import axiosClient from "@/AxiosClient";
import FeedbackForm from "@/components/CreateFeedback/FeedbackForm";
import FeedbackHeader from "@/components/CreateFeedback/FeedbackHeader";
import { Button } from "@/components/ui/button";
import { CircleDot, FileCheck, Loader, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function CreateFeedback({}) {
    const {ticketId} = useParams()
    const [ticket, setTicket] = useState({})
    const [closing, setClosing] = useState(true)
    const [done, setDone] = useState(false)
    const nav = useNavigate();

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

    const handleClose = (id) => {
        setClosing(true)
        toast.promise(axiosClient.patch(`api/tickets/${id}/close`) , {
            loading: "Updating ticket status...",
            success: () => {
                // getTicket(ticketId)
                setClosing(false)
                nav(`/ticket/${ticketId}/details`)
                return "Ticket closed successfully."
            },
            error: "Failed to update ticket status. Please try again."
        })
    }

    useEffect(() => {
        getTicket(ticketId)
        // const timer = setTimeout(() => {
        //     setClosing(false)
        //     console.log("Closing timer finished, closing state set to false");
        // }, 2000);
        // return () => clearTimeout(timer);
    }, [])
    

    // if(closing)
    if(false) 
    return (
        <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                <div className="flex items-center justify-center h-full">
                    <div className="flex flex-row gap-5">
                        <Loader className="animate-spin w-15 h-15"/>
                        <div>
                            <p className="font-bold text-3xl">Closing your Ticket...</p>
                            <p className=" text-slate-500">Please wait while we close your ticket.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )

    if(done){
        return(
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col gap-5 items-center justify-center">
                            <div className="flex items-center justify-center size-24 rounded-md bg-green-200 border border-green-500">
                                <FileCheck className="size-14 text-green-900"/>
                            </div>
                            <div className="text-center">
                                <p className="font-bold text-3xl">Feedback Submitted</p>
                                <p className="text-xs text-slate-700">Your feedback is succesfully heard, you may close the ticket.</p>
                            </div>
                            <Button onClick={() => handleClose(ticket.id)} className="bg-green-700 hover:bg-green-700/90 text-white">
                                <CircleDot className="size-4 mr-2"/>
                                Close Ticket
                            </Button>   
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
       <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2 overflow-hidden">
                <div className="flex flex-col pt-4 md:pt-6 flex-1">
                    <FeedbackHeader ticket={ticket}/>
                    <FeedbackForm ticket={ticket} setDone={setDone}/>
                </div>
            </div>
        </div>
    )
}