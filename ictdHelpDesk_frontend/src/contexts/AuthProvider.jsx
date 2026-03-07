import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext({
    user: null,
    setUser: () => {},
    accountRole: null,
});

export const AuthContextProvider = ({ children }) => {
    const roleMapping = {
        1: "System Admin",
        2: "Adminnistrator",
        3: "Manager",
        4: "Officer",
        5: "User"
    }


    const [user, _setUser] = useState(null);
    const [accountRole , _setAccountRole] = useState(null);

    function setUser(user) {    
        _setUser(user);
    }

    function setAccountRole(roleId) {
        const roleName = roleMapping[roleId] || "Unknown Role";
        _setAccountRole(roleName);
    }

    useEffect(() => {
        setAccountRole(user?.account_role_id);
    }, [user]);


    return (
        <AuthContext.Provider value={{
            user,
            setUser,
            accountRole,
            setAccountRole
        }}>
            {children}
        </AuthContext.Provider>
    )
};
 
export const useAuth = () => useContext(AuthContext);