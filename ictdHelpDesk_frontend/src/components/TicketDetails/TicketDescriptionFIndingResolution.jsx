import { Skeleton } from "../ui/skeleton";

const TicketDescriptionFindingResolution = ({ ticket, isLoading }) => {

    return(
        <div className="py-4 px-6 space-y-10 w-full">
            {
                isLoading ? <>
                    <div>
                        <p className="text-sm text-slate-500 mb-2 font-medium">Ticket Description:</p>
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-lg h-5  mb-1" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 mb-2 font-medium">Findings:</p>
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-lg h-5  mb-1" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 mb-2 font-medium">Resolution:</p>
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-full h-5 mb-1.5" />
                        <Skeleton className="w-lg h-5  mb-1" />
                    </div>
                </>
                : <>
                    {
                        ticket.description ?
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Ticket Description:</p>
                            <p className="text-sm text">
                                {ticket.description}
                            </p>
                        </div> :
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Ticket Description:</p>
                            <p className="text-sm italic text-slate-500"> No given description for this ticket. </p>
                        </div>

                    }
                    {
                        ticket.findings == "N/A" ?
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Findings:</p>
                            <p className="text-sm italic text-slate-500"> No findings for this ticket.</p>
                        </div> :
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Findings:</p>
                            <p className="text-sm whitespace-pre-wrap wrap-break-word">
                                {ticket.findings}
                            </p>
                        </div>
                    }
                    {
                        ticket.resolution == "N/A" ?
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Resolution:</p>
                            <p className="text-sm italic text-slate-500"> No resolution for this ticket.</p>
                        </div> :
                        <div>
                            <p className="text-sm text-slate-500 mb-2 font-medium">Resolution:</p>
                            <p className="text-sm whitespace-pre-wrap">
                                {ticket.resolution}
                            </p>
                        </div>
                    }
                </>
            }
            
        </div>
    ); 
}

export default TicketDescriptionFindingResolution
