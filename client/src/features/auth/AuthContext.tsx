import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import api, { setAuthToken } from "../../utils/api";
import { getToken } from "firebase/messaging";
import { messaging } from "../../config/firebase/firebaseConfig";

interface User {
  id: string;
  email: string;
}

export interface AuthContextType {
    isAuthenticated: () => boolean;
    user: User | null;
    token: string | null;
    login: (userData: User, token: string) => void;
    updateUser: (userData: Partial<User>) => void;
    updateToken: (token: string) => void;
    logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {

    const [user, setUser] = useState<User | null>(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user') as string) : null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));

    useEffect(() => {
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [user]);

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    }, [token]);
    
    const login = (userData: User, authToken: string) => {
        setUser(userData);
        setToken(authToken);
        setAuthToken(authToken);

        Notification.requestPermission().then(async (permission) => {
            if (permission === 'granted') {
                console.log('Notification permission granted.');

                const token = await getToken(messaging, { 
                    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
                    serviceWorkerRegistration: await navigator.serviceWorker.ready
                });

                if (token) {
                    const res = await api.post('/Customer/firebase-token', { token, userId: userData.id });
                    if (res.status === 200) {
                        console.log('Firebase token updated successfully');
                    } else {
                        console.error('Failed to get Firebase token.');
                    }
                }
            } else {
                console.error('Notification permission denied.');
            }
            }).catch((error) => {
                console.error('Error requesting notification permission:', error);
            }
        );
    }

    const updateUser = (userData: Partial<User>) => {
        setUser((prevUser) => {
            if (!prevUser) return prevUser;
            return { ...prevUser, ...userData } as User;
        });
    }

    const updateToken = (authToken: string) => {
        setToken(authToken);
    }

    const logout = () => {
        setUser(null);
        setToken(null);
    }

    const isAuthenticated = () => {
        return !!user && !!token;
    }

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                user,
                token,
                login,
                updateUser,
                updateToken,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}