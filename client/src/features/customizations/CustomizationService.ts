import api from "../../utils/api";
import OrderCustomizationResponse from "./dtos/OrderCustomizationResponse.dto";
import ICustomizationCategory from "./models/CustomizationCategory";

export default class CustomizationService {


    static async getItemCustomizations(itemId: string) : Promise<ICustomizationCategory[]> {
        const res = await api.get(`Customization/item/${itemId}/customizations`);
        return res.data;
    }

    static async getOrderCustomizations(orderId: string) : Promise<OrderCustomizationResponse> {
        const res = await api.get(`UserCustomization/order/${orderId}`);
        return res.data;
    }

}
