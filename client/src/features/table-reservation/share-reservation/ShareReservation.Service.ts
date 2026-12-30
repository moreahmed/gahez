import api from "../../../utils/api";
import ShareLinkResponse from "./dtos/ShareLinkResponse.dto";

export default class ShareReservationService {

    static async generateShareLink(reservationId: string): Promise<string> {
        const res = await api.post<ShareLinkResponse>('ShareReservation/generate-link/', { reservationId });
        return res.data.link;
    }

    static extractTokenFromLink(link: string): string | null {
        return link.split('?token=')[1] || null;
    }

    static async verifyToken(token: string): Promise<string> {
        try {
            const res = await api.get('ShareReservation/access-reservation/', {
                headers: { "x-share-reservation-token": token }
            });
            
            if (res.status === 200) {
                return res.data.reservationId;
            }
            
            throw new Error('Invalid or expired token');

        } catch (error) {
            throw new Error('Invalid or expired token');
        }
    }
    
}
