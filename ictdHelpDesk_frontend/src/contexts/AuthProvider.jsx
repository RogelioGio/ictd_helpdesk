import { createContext, useContext, useState } from "react";


const AuthContext = createContext({
    user: null,
    setUser: () => {}
});

export const AuthContextProvider = ({ children }) => {
    const [user, _setUser] = useState(null);



    function setUser(user) {
        console.log("Setting user in context:", user);
        _setUser(user);
    }

    return (
        <AuthContext.Provider value={{
            user,
            setUser
        }}>
            {children}
        </AuthContext.Provider>
    )
};
 
export const useAuth = () => useContext(AuthContext);