import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";

const AssignTicket = ({ ticket, fetchTicket, open, setOpen }) => {
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-5xl">
                <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">Assign Ticket</DialogTitle>
                        <DialogDescription className="text-sm text-gray-700 hidden lg:flex">
                                Assign an existing ticket to a user by modifying the form below. Please ensure that all required fields are completed accurately to assign the ticket successfully.
                        </DialogDescription>
                        <DialogDescription className="text-sm text-gray-700 lg:hidden flex sm:text-left text-center">
                                Assign an existing ticket to a user by modifying the form below.
                        </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
}

export default AssignTicket;