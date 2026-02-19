import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "./layout/GuestLayout";
import LoginForm from "./components/LoginForm";
import LoginRegisterPage from "./views/LoginRegisterPage";
import AuthenticatedLayout from "./layout/AuthenticatedLayout";
import Dashboard from "./views/Dashboard";

const router = createBrowserRouter([
    {
        path: "/",
        element: <AuthenticatedLayout/>,
        children: [
            {
                path: "",
                element: <Dashboard/>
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