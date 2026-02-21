import DashboardHeader from "@/components/Dashboard/DashboardHeader";
import DashboardContent from "@/components/Dashboard/DashboardContent";

export default function Dashboard() {
    return (
        <>
            <div className="flex flex-1 flex-col">
                <div className="@container/main flex flex-1 flex-col gap-2">
                    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 flex-1">
                        <DashboardHeader/>
                        <DashboardContent/>
                    </div>
                </div>
            </div>
        </>
    )
}