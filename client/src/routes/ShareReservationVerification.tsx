import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import ShareReservationService from "../features/table-reservation/share-reservation/ShareReservation.Service";
import { useReservationContext } from "../features/table-reservation/share-reservation/Reservation.context";

export default function ShareReservationVerification() {

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const {openReservation} = useReservationContext();

    const token = searchParams.get("token");
    console.log("Token:", token);

    if (!token) {
        return <div>Invalid or missing token.</div>;
    }

    useEffect(()=>{
        const verifyToken = async () => {

            try {
                const reservationId = await ShareReservationService.verifyToken(token);
                if (reservationId) {
                    openReservation(token);
                    navigate(`/reservation/${reservationId}`);
                }

                setError('Invalid or expired token');
            }
            catch (error: any) {
                setError(error.message);
            }
        }

        verifyToken();
    }, [])

    return (
        <div>
            {error ? <div>{error}</div> : <div>Verifying token...</div>}
        </div>
    )

}