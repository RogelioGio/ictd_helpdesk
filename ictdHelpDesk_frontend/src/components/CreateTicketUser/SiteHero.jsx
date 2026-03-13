import { FilePenLine, FileText } from "lucide-react";
import { Button } from "../ui/button";
import AddTicket from "../TicketManagement/AddTicket";
import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useNavigate } from "react-router-dom";

const SiteHero = ({ fetchTickets }) => {
    const [openAdd, setOpenAdd] = useState(false)
    const nav = useNavigate();
    
    return (
        <div className="px-4 py-4 flex flex-row gap-4 rounded-lg bg-secondary/90 justify-between items-center">
            <div className="px-8 py-12">
                <h1 className="text-6xl font-bold">Tech Trouble? <br /> We’ve Got Your Back.</h1>
                <h1 className="pb-5 pt-2">Submit a Request • Track Progress • Find Answers</h1>
            </div>
            <div className="px-8 flex flex-col gap-4"> {/* Keeps buttons stacked on the right */}
                <Dialog open={openAdd} onOpenChange={setOpenAdd} >
                    <DialogTrigger>
                        <Button size="lg" className="h-16 w-80 text-xl rounded-md justify-start px-8 shadow-sm">
                            <FilePenLine className="size-6 mr-5" />
                            <span>Submit a ticket</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-5xl">
                        <AddTicket setOpen={setOpenAdd} fetchTickets={fetchTickets}/>
                    </DialogContent>
                </Dialog>
                <Button size="lg" variant="outline" className="h-16 w-80 text-xl rounded-md justify-start px-8 shadow-sm" onClick={() => nav('/review-tickets')}>
                    <FileText className="size-6 mr-5" />
                    <span>Review your tickets</span>
                </Button>
            </div>

        </div>
    )
}
export default SiteHero;