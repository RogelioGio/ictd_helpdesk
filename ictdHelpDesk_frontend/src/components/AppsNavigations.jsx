import { Cog, FileChartColumn, FileSliders, LayoutDashboard, MessageCircleWarning, Monitor, MonitorCog, Table, User, UserCog, Wrench } from "lucide-react";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem 
} from "./ui/sidebar";
import UserProfile from "./UserProfile";


const navigationItems = [
    {
        title: "Dashboard",
        icon: <LayoutDashboard/>,
        isActive: true,
        url: "#"
    },
    {
        title: "User Management",
        icon: <UserCog/>,
        isActive: false,
        url: "#"
    },
    {
        title: "Ticket Management",
        icon: <MessageCircleWarning/>,
        isActive: false,
        url: "#"
    },
    {   
        title: "System Report",
        icon: <FileChartColumn/>,
        isActive: false,
        url: "#"
    },
    {
        title: "System Configuration",
        icon: <Cog/>,
        isActive: false,
        url: "#"
    }
]

const loginAs = [
    {
        title: "Admin",
        icon: <UserCog/>,
        isActive: false,
        url: "#"
    },
    {
        title: "IT Personnel",
        icon: <MonitorCog/>,
        isActive: false,
        url: "#"
    },
    {
        title: "End User",
        icon: <User/>,
        isActive: false,
        url: "#"
    }
]

const NavigationGroups = ({items}) => {
    return (
        <SidebarGroup>
            <SidebarGroupContent className="flex flex-col gap-2">
                <SidebarMenu>
                    {   items ?
                        items.map((item, index) => (
                            <SidebarMenuItem key={index}>
                                <SidebarMenuButton tooltip={item.title} isActive={item.isActive}>
                                    {item.icon}
                                    <span className="ml-2">{item.title}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )) : null
                    }
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

const LoginAsGroup = ({items, ...props }) => {
    return (
        <SidebarGroup {...props}>
            <SidebarGroupContent className="flex flex-col gap-2">
                <SidebarMenu>
                    {
                        items ?
                        items?.map((item, index) => (
                            <SidebarMenuItem key={index}>
                                <SidebarMenuButton tooltip={item.title}>
                                    {item.icon}
                                    <span className="ml-2">{item.title}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )) : null
                    }
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

const AppsNavigations = ({ ...props }) => {

    return (
        // collapsible="offcanvas"
        <Sidebar {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        {/* Header Logo */}
                        <SidebarMenuButton  className="data-[slot=sidebar-menu-button]:p-1.5! h-fit hover:bg-transparent hover:text-primary/90 active:bg-transparent active:text-primary/90">
                            <div className="rounded-md bg-gray-200/80 p-2 aspect-square flex items-center justify-center">
                                <Wrench className="h-6 w-6"/>
                            </div>
                            <div>
                                <p className="text-xs font-normal font-google">Land Registration Authority</p>
                                <h1 className="font-google font-bold text-lg">IT Service Desk</h1>
                            </div>
                        </SidebarMenuButton>
                </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavigationGroups items={navigationItems}/>
                <LoginAsGroup items={loginAs} className="mt-auto"/>
            </SidebarContent>
            <SidebarFooter>
                <UserProfile />
            </SidebarFooter>
        </Sidebar>
    )
}

export default AppsNavigations