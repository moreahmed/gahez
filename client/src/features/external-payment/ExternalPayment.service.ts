import api from "../../utils/api";
import InstapayDetailsResponse from "./instapay/InstapayDetailsResponse.dto";

export default class ExternalPaymentService {

    public static async getIstapayUrl(branchId: string): Promise<InstapayDetailsResponse> {
        const res = await api.get(`/Branch/instapay/${branchId}`);
        return res.data;
    }

}