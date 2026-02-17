import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "./layout/GuestLayout";
import LoginForm from "./components/LoginForm";
import LoginRegisterPage from "./views/LoginRegisterPage";
import AuthenticatedLayout from "./layout/AuthenticatedLayout";
import Dashboard from "./views/Dashboard";

const router = createBrowserRouter([
    {
        path: "",
        element: <GuestLayout/>,
        children: [
            {
                path: "/",
                element: <LoginRegisterPage/>
            }
        ]
    },
    {
        path: "/",
        element: <AuthenticatedLayout/>,
        children: [
            {
                path: "dashboard",
                element: <Dashboard/>
            }
        ]
    }

])

export default router;