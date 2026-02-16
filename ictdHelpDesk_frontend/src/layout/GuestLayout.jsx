import { useEffect } from "react";
import { Outlet } from "react-router-dom";

export default function GuestLayout(){
    useEffect(() => {
        document.title = "ICTD Help Desk"
    }, [])

    return(
        <Outlet/>
    )
}