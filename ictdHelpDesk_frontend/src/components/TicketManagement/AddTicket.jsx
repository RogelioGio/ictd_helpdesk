import { Dialog } from "radix-ui";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Separator } from "../ui/separator";
import { Button } from "../ui/button";
import { useFormik } from "formik";
import TicketForm from "./TicketForm";
import { AddTicketInputProvider } from "@/contexts/AddTicketInputContext";

const AddTicket = () => {
    const formik = useFormik({
        initialValues: {
            'activity': '',
            'activitySpecification': '',
            'assetNumber': '',
            'description': '',
        },
    });
    return (
        <>
            <DialogHeader>
                <DialogTitle className="text-2xl font-bold">Add Ticket</DialogTitle>
                <DialogDescription className="text-sm text-gray-700 hidden lg:flex">
                    Fill in the details below to open a new support ticket. Specify the activity type, and asset number to get started.
                </DialogDescription>
            </DialogHeader>
            <AddTicketInputProvider>
                <TicketForm formik={formik}/>
            </AddTicketInputProvider>
            <DialogFooter>
                <DialogClose>
                    <Button variant="outline" size="lg">
                        Cancel
                    </Button>
                </DialogClose>
                <Button
                        variant="default"
                        size="lg"
                        className=""
                        onClick={() => {}}
                    >
                        Create Ticket
                </Button>
            </DialogFooter>
        </>
    )
}

export default AddTicket;