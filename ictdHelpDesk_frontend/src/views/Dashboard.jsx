import axiosClient from "@/AxiosClient"
import { useAuth } from "@/contexts/AuthProvider";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Dashboard() {
    const { user, setUser } = useAuth();
    const nav = useNavigate();
    function handleLogout() {
        const req = axiosClient.post('/api/logout')
        
        toast.promise(req, {
            loading: 'Logging out...',
            success: () => {
                setUser(null);
                nav('');
                return 'Logout successful';
            },
            error: 'Logout failed',
        });
    }

    return (
        <div>
            <h1>the user is authenticated</h1>
            <button onClick={()=>handleLogout()}>Logout</button>
        </div>
    )
}