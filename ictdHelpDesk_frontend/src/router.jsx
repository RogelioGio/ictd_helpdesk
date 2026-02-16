import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "./layout/GuestLayout";
import LoginForm from "./components/LoginForm";
import LoginRegisterPage from "./views/LoginRegisterPage";

const router = createBrowserRouter([
    {
        path: "/",
        element: <GuestLayout/>,
        children: [
            {
                path: "/",
                element: <LoginRegisterPage/>
            }
        ]
    }
])

export default router;