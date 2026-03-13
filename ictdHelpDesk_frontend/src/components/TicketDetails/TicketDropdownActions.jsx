import { ArrowUpFromLine, Ellipsis, EllipsisVertical, Trash } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Button } from "../ui/button";

const TicketDropdownActions = ({accountrole}) => {
    const dropdDownContents = {
        SystemAdmin: [
            {
                title: "Export Ticket",
                icon: ArrowUpFromLine,
            },
            {
                title: "Delete Ticket",
                icon: Trash,
                destructive: true,
                seperator: true
            }   
        ]
    }




    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <EllipsisVertical className="w-4 h-4" data-icon="inline-start"/>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {
                    dropdDownContents[accountrole]?.map((item, index) => (
                        <>
                            {
                                item.seperator ? 
                                <DropdownMenuSeparator key={index}/> : null
                            }
                            <DropdownMenuItem key={index} variant={item.destructive ? "destructive" : "default"} className="px-4">
                                <item.icon className="w-4 h-4" data-icon="inline-start"/>
                                {item.title}
                            </DropdownMenuItem>
                        </>
                    ))
                }
            </DropdownMenuContent>
        </DropdownMenu>
    )
};

export default TicketDropdownActions;