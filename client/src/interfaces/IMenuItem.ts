export default interface IMenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    imageUrl: string;
    image: string;
    preparationTime: number;
    isAvailable: boolean;
}