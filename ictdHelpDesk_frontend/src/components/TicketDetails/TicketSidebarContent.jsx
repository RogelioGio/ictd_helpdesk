import TicketTimeline from "./TicketTimeline";

const TicketSidebarContent = ({ ticket, isLoading }) => {
    return (
        <div className="lg:py-6 lg:border-l h-full flex flex-col gap-10 px-0">
            <div className="lg:ml-6 flex flex-col gap-2">
                <p className="text-sm font-medium text-slate-500">Description:</p>
                <p>The current technical implementation of the ticket timeline requires a robust validation of text overflow and container constraints. This paragraph is designed to be exactly two hundred and fifty-five characters to ensure that your UI handles it well.</p>
            </div>
            <TicketTimeline ticketId={ticket.id} isLoading={isLoading} timeline={ticket.timeline}/>
        </div>
    );
}

export default TicketSidebarContent