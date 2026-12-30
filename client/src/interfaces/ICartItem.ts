import IMenuItem from "./IMenuItem";

export default class CartItem {
    itemId: string;
    item: IMenuItem;
    comment: string;
    quantity: number;
    customizations: any[];

    constructor(itemId: string, item: IMenuItem, comment: string, quantity: number, customizations: any[] = []) {
        this.itemId = itemId;
        this.item = item;
        this.comment = comment;
        this.quantity = quantity;
        this.customizations = customizations;
    }
}