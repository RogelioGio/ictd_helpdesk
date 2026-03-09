import axiosClient from "@/AxiosClient";
import { useAuth } from "@/contexts/AuthProvider";
import { use, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import bgImage from "../assets/LoginRegistrationImage.jpg";
import { Loader, Wrench } from "lucide-react";
import AppsNavigations from "@/components/AppsNavigations";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Database, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";
import SiteHeader from "@/components/SiteHeader";
import { NavigationProvider } from "@/contexts/NavigationProvider";
import ActiveTicketSidebar from "@/components/ActiveTicketSidebar";
import TicketDetailsPage from "@/views/TicketDetailsPage";
import { echoInstance } from "@/echo";


export default function AuthenticatedLayout() {
    const { user, setUser } = useAuth({});
    const [loading, setLoading] = useState(false);
    const [tickets, setTickets] = useState([]);
    const [ticketId, setTicketId] = useState(null);
    const nav = useNavigate();

    useEffect(() => {
        document.title = "LRA | IT Service Desk";
        if (!user) {
            setLoading(true);
            axiosClient.get('/api/user')
            .then(response => {
                    setUser(response.data);
                    setLoading(false);
                })
                .catch(error => {
                    nav('/login');
                });
        }
    }, [])

    useEffect(() => {
        if (!user) return;

        const channelName = `App.Models.User.${user.id}`;
        const channel = echoInstance.private(channelName);
        
        channel.on('pusher:subscription_succeeded', () => {
        console.log('✅ Subscribed to:', channelName)
        })
        .on('pusher:subscription_error', (error) => {
            console.error('❌ Subscription error for channel:', channelName, error);

        return () => {
            echoInstance.leave(channelName);
        };
    });

    },[user?.id])

    const isOfficer = user?.account_role_id == 4;
    const handleSidebar = isOfficer ? "350px" : "16rem";
    
        return (
            <>
                {!loading ? 
                        <SidebarProvider
                            style={{ 
                                "--sidebar-width": handleSidebar, 
                                "--sidebar-wrapper-width": handleSidebar 
                            }}
                            className="no-scrollbar"
                        >
                            {/* <AppsNavigations variant="inset" /> */}
                            {
                                user?.account_role_id == 1 || user?.account_role_id == 2 || user?.account_role_id == 3 ?
                                <AppsNavigations variant="inset" /> : 
                                user?.account_role_id == 4 ?
                                <ActiveTicketSidebar /> :
                                null
                            }
                            <SidebarInset className="no-scrollbar">
                                {
                                    user?.account_role_id == 5 ? null : <SiteHeader /> 
                                }
                                    <Outlet />
                            </SidebarInset>
                        </SidebarProvider>
                : <div className="flex flex-col items-center gap-2 text-center w-full h-screen justify-center">
                    <img src={bgImage} alt="Background" className="w-full h-full object-cover" />
                    <div className="absolute w-full h-screen flex flex-col justify-center items-center bg-gray-900/70 backdrop-blur-sm p-10"> 
                        <div className="w-fit h-screen flex flex-col gap-5">
                            <div className="flex flex-row gap-3 items-center flex-1">
                                <Loader className="animate-spin text-white" size={60}/>
                                <div className="flex flex-col items-start md:gap-2">
                                    <p className="md:text-5xl font-bold font-google text-white">Loading your account</p>
                                    <p className="font-google font-regular text-gray-400 md:text-base text-xs">If this takes too long, please refresh the page.</p>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-center items-center">
                                <div className="rounded-md bg-gray-200/10 border border-white p-2 aspect-square flex items-center justify-center">
                                        <Wrench className="h-6 w-6 " color="white"/>
                                </div>
                                <div>
                                    <p className="text-xs font-normal font-google text-white">Land Registration Authority</p>
                                    <h1 className="font-google font-bold text-xl text-white">IT Service Desk</h1>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>}
            </>
        )
}
