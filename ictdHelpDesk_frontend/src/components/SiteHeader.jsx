import { useNavigation } from "@/contexts/NavigationProvider";
import { Separator } from "./ui/separator";
import { SidebarTrigger } from "./ui/sidebar";


const SiteHeader = () => {
    const { activeTab } = useNavigation();
    return (
        <header className="flex h-10 items-center px-4 border-b">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4"/>
            <div className=" text-google-sans font-medium flex items-center gap-2 text-sm justify-between">
                <p>{activeTab?.title || "Dashboard"}</p>
            </div>
        </header>
    )
}

export default SiteHeader;