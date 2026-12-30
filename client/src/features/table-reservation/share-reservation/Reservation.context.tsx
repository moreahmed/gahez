import { createContext, useContext, useEffect, useState } from "react";

interface ReservationContextType {
    reservationToken: string | null;
    openReservation: (token: string) => void;
    closeReservation?: () => void;
}

export const ReservationContext = createContext<ReservationContextType | undefined>(undefined);

export const ReservationContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [reservationToken, setReservationToken] = useState<string | null>(localStorage.getItem("reservationToken") || null);

    const closeReservation = () => {
        setReservationToken(null);
    };

    const openReservation = (token: string) => {
        setReservationToken(token);
    };

    useEffect(() => {
        if (reservationToken == null) {
            localStorage.removeItem("reservationToken");
        }
        else {
            localStorage.setItem("reservationToken", reservationToken);
        }
    }, [reservationToken]);

    return (
        <ReservationContext.Provider value={{ reservationToken, openReservation, closeReservation }}>
            {children}
        </ReservationContext.Provider>
    );
};

export const useReservationContext = () => {
    const context = useContext(ReservationContext);
    if (!context) {
        throw new Error("useReservationContext must be used within a ReservationContextProvider");
    }
    return context;
};
