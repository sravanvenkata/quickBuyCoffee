import Auth from "./components/auth/Auth";
import { getCurrentUser } from "./services/user";
import { useState , useEffect } from "react";
import AdminUI from "./components/Admin/AdminUI";
import UserUI from "./components/User/UserUI";
import {BrowserRouter , Routes , Route , Navigate } from "react-router-dom";

function App(){
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [authError, setAuthError] = useState("");
    const [sessionCheck, setSessionCheck] = useState(0);

    useEffect(() => {
        let isCurrent = true;
        getCurrentUser()
            .then((currentUser) => {
                if (isCurrent) {
                    setUser(currentUser);
                    setAuthError("");
                }
            })
            .catch((error) => {
                if (!isCurrent) return;
                if (error.response?.status === 401) {
                    setUser(null);
                    setAuthError("");
                } else {
                    setAuthError("Unable to verify your login session. Please try again.");
                }
            })
            .finally(() => {
                if (isCurrent) setIsLoading(false);
            });

        return () => {
            isCurrent = false;
        };
    }, [sessionCheck]);
    
    const handleLogout = () => {
        setUser(null);
    };

    if (isLoading) {
        return <div className="p-6 text-center">Checking your login session...</div>;
    }

    if (authError) {
        return (
            <div className="p-6 text-center">
                <p role="alert" className="mb-3 text-red-600">{authError}</p>
                <button
                    className="rounded bg-blue-500 px-4 py-2 text-white"
                    onClick={() => {
                        setIsLoading(true);
                        setSessionCheck((check) => check + 1);
                    }}
                >
                    Retry
                </button>
            </div>
        );
    }
    
    if(!user){
        return <Auth onAuth={setUser} />;
    }

    return (
        <BrowserRouter>
        <Routes>
            {user.role === "admin" ? (
                <Route path = "/*" element = {<AdminUI onLogout={handleLogout}/>}/> ) :
                (<Route path = "/*" element = {<UserUI onLogout={handleLogout}/>}/>
            )}
            <Route path = "*" element = {<Navigate to = "/" replace />}/>
        </Routes>
        </BrowserRouter>
    );
    
}
export default App;