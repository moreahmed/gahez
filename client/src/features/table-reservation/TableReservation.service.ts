import api from "../../utils/api";
import IOrder from "../order/IOrder";

export default class TableReservationService {

    static async getReservationOrders(reservationId: string, token: string) : Promise<IOrder[]> {
        const res = await api.get<IOrder[]>(`Order/reservation/${reservationId}/`, {
            headers: {
                'x-share-reservation-token': token
            }
        });
        return res.data;
    }

    static async getReservationOfOrder(orderId: string) : Promise<string> {
        const res = await api.get<{ reservationId: string }>(`Order/get-reservation/${orderId}/`);

        return res.data.reservationId;
    }

}