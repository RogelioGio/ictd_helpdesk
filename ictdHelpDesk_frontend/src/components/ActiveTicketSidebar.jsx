import { CircleDot, FileIcon, icons, MessageCircle, MessageCircleQuestionMark, UserCog, Wrench } from "lucide-react";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "./ui/sidebar";
import { format } from "date-fns";

const ActiveTicketSidebar = ({...props}) => {
    const ticketStatus = [
        {
            icon: <FileIcon className=""/>,
            text: "All Tickets"
        },
        {
            icon: <MessageCircleQuestionMark className=""/>,
            text: "Open"
        },
        {
            icon: <UserCog className=""/>,
            text: "Assigned"
        },
        {
            icon: <Wrench className=""/>,
            text: "Responded"
        },
        {
            icon: <CircleDot className=""/>,
            text: "Closed"
        }
    ]


    return (
        <Sidebar {...props}
            className="overflow-hidden *:data-[sidebar=sidebar]:flex-row flex"
        >
            <Sidebar collapsible="none" className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r">
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                        <SidebarMenuButton size="lg" className="md:h-8 md:p-0">
                            <div className="rounded-md bg-gray-200/80 p-2 flex items-center justify-center size-8">
                                <Wrench className="h-6 w-6"/>
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate text-xs font-normal font-google">Land Registration Authority</span>
                                <span className=" truncate font-google font-bold text-lg">IT Service Desk</span>
                            </div>
                        </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupContent className="px-1.5 md:px-0">
                            <SidebarMenu>
                                {
                                    ticketStatus.map((item, index) => (
                                        <SidebarMenuItem key={index}>
                                            <SidebarMenuButton tooltip={{children: item.text, hidden:false}} className="px-2.5 md:px-2">
                                                {item.icon}
                                                <span>{item.text}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))
                                }
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>

            <Sidebar collapsible="none" className="hidden flex-1 md:flex">
                <SidebarHeader className="p-4 border-b">
                    
                </SidebarHeader>
                <SidebarGroupContent>
                    {
                        Array.from({length: 5}).map((_, index) => (
                            <div
                                href="#"
                                key={index}
                                className="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                                
                                <div className="flex w-full items-center gap-2">
                                    <span>Hello</span>{" "}
                                </div>
                                <span className="font-medium"></span>
                                <span className="line-clamp-2 w-65 text-xs whitespace-break-spaces">
                                   
                                </span>
                                
                            </div>
                        ))
                    }
                </SidebarGroupContent>
            </Sidebar>
        </Sidebar>
    );
}

export default ActiveTicketSidebar;