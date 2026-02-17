import axiosClient from "@/AxiosClient";
import { useAuth } from "@/contexts/AuthProvider";
import axios from "axios";
import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";

export default function GuestLayout(){
    const nav = useNavigate();
    const { user, setUser } = useAuth();
    
    useEffect(() => {
        document.title = "LRA | IT Service Desk";
        if (!user) {
            axiosClient.get('/api/user')
            .then(response => {
                    setUser(response.data);
                    nav('/dashboard');
                })

        } else {
            nav('/dashboard');
        }
    }, [])

    

    return(
        <Outlet/>
    )
}