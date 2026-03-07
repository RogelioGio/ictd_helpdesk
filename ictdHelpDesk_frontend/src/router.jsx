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

const router = createBrowserRouter([
    {
        path: "/",
        element: <AuthenticatedLayout/>,
        children: [
            {
                path: "/",
                element: <Dashboard/>
            },
            {
                path: "dashboard",
                element: <Dashboard/>
            },
            {
                path: "usermanagement",
                element: <UserManagement/>,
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
                path: "ticket/:ticketId/details",
                element: <TicketDetailsPage/>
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