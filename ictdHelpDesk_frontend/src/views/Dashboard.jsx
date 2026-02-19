import axiosClient from "@/AxiosClient"
import AppsNavigations from "@/components/AppsNavigations";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthProvider";
import { Database, LayoutDashboard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Dashboard() {
    return (
        <p>Hello</p>
    )
}