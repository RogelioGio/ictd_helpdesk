import axiosClient from "@/AxiosClient";
import { Loader, Wrench } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/LoginRegistrationImage.jpg"; 
import { useAuth } from "@/contexts/AuthProvider";

export default function OfficerRedirect() {
    const nav = useNavigate();
    const {accountRole} = useAuth();

    useEffect(() => {
        axiosClient.get('/api/tickets')
            .then(({data}) => {
                const firstTicketId = data.data[0]?.ticketId;
                if (firstTicketId) {
                    accountRole === "Officer" ?
                    nav(`/ticket/${firstTicketId}/details`)
                    : nav(`/review-tickets/${firstTicketId}/details`);
                } else {
                    nav('/dashboard'); // Redirect to dashboard if no tickets are available
                }})
            .catch(error => {
                toast.error("Failed to fetch active tickets.");
            });
    }, [nav]);

    return (
        <div className="flex flex-col items-center gap-2 text-center w-full justify-center flex-1">
             <div className="flex flex-row gap-3 items-center flex-1">
                        <Loader className="animate-spin" size={40}/>
                        <div className="flex flex-col items-start">
                            <p className="md:text-xl font-bold font-google">Loading Tickets</p>
                            <p className="font-google font-regular text-gray-400 md:text-base text-xs">If this takes too long, please refresh the page.</p>
                        </div>
                    </div>
        </div>
    )
}