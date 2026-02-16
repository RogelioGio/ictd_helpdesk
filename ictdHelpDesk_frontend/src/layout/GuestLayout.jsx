import { useEffect } from "react";
import { Outlet } from "react-router-dom";

export default function GuestLayout(){
    useEffect(() => {
        document.title = "LRA | IT Service Desk";
    }, [])

    return(
        <Outlet/>
    )
}