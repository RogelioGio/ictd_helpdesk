import ActiveTicketSidebar from "@/components/ActiveTicketSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Outlet } from "react-router-dom";

export function UserReviewTicket() {
    return (
        <SidebarProvider
            style={{ 
                "--sidebar-width": "25rem", 
                "--sidebar-wrapper-width": "25rem"
        }}>
            <ActiveTicketSidebar />
            <Outlet/>
        </SidebarProvider>
    )
}

