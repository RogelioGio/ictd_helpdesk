import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "./layout/GuestLayout";
import LoginForm from "./components/LoginForm";
import LoginRegisterPage from "./views/LoginRegisterPage";
import AuthenticatedLayout from "./layout/AuthenticatedLayout";
import Dashboard from "./views/Dashboard";
import TicketManagement from "./views/TicketManagement";
import SystemReport from "./views/SystemReport";
import { SystemConfiguration } from "./views/SystemConfiguration";
import UserManagement from "./views/UserManagement";
import TicketDetailsPage from "./views/TicketDetailsPage";
import OfficerRedirect from "./views/OfficerRedirect";
import CreateTicketUsers from "./views/CreateTicketUsers";
import CreateFeedback from "./views/CreateFeedback";
import { UserReviewTicket } from "./views/UserReviewTicket";
import WorkloadMonitoring from "./views/WorkloadMonitoring";

const router = createBrowserRouter([
    {
        path: "/",
        element: <AuthenticatedLayout/>,
        children: [
            {
                path: "dashboard",
                element: <Dashboard/>
            },
            {
                path: "usermanagement",
                element: <UserManagement/>,
            },
            {
                path: "workloadmonitoring",
                element: <WorkloadMonitoring/>,
            },
            {
                path: "ticketmanagement",
                element: <TicketManagement/>,
            },
            {
                path: "tickets",
                element: <OfficerRedirect/>,
            },
            {
                path: "create-ticket",
                element: <CreateTicketUsers />
            },
            {
                path: "review-tickets",
                element: <UserReviewTicket/>,
                children: [
                    {
                        index: true, 
                        element: <OfficerRedirect /> 
                    },
                    {
                        path: ":ticketId/details",
                        element: <TicketDetailsPage/>
                    }
                ]
            },
            {
                path: "ticket/:ticketId/details",
                element: <TicketDetailsPage/>
            },
            {
                path: "ticket/:ticketId/details/leave_feedback",
                element: <CreateFeedback/>
            },
            {
                path: "systemreport",
                element: <SystemReport/>
            },
            {
                path: "systemconfiguration",
                element: <SystemConfiguration/>
            }
        ]
    },
    {
        path: "/",
        element: <GuestLayout/>,
        children: [
            {
                path: "login",
                element: <LoginRegisterPage/>
            }
        ]
    },

])

export default router;