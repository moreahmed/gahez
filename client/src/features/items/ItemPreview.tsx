import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import IMenuItem from "../../interfaces/IMenuItem";
import api from "../../utils/api";
import FileService from "../../services/fileService";
import { Icon } from "@iconify/react";
import { useCart } from "../cart/CartContext";
import { useBranch } from "../restaurant/BranchContext";
import CartItem from "../../interfaces/ICartItem";
import ItemCustomizations from "../customizations/ItemCustomizations";

export default function ItemPreview(){
    
    const { itemId } = useParams<{ itemId: string }>();
    const [item, setItem] = useState<IMenuItem | null>(null);
    const [itemInCart, setItemInCart] = useState<boolean>(false);
    const { selectedBranchId } = useBranch();
    const { carts, addToCart, updateCartItemCustomizations, updateCartItemQuantity, lookForItem } = useCart();
    const [customizations, setCustomizations] = useState<any>({});

    const [searchParams] = useSearchParams();
    const tableParam = searchParams.get("table");

    useEffect(() => {
        const fetchItem = async () => {
            const response = await api.get(`/Item/${itemId}?branchId=${selectedBranchId}`);
            if (response.status !== 200) {
                console.error("Failed to fetch item");
                return;
            }

            // Extract image presigned URL
            const image = await FileService.getPresignedUrl(response.data.imageUrl);

            setItem({ ...response.data, image });
        };

        fetchItem();
        if (selectedBranchId && itemId) {
            const cartItem = lookForItem(selectedBranchId, itemId);
            if (cartItem) {
                setItemInCart(cartItem !== null);
            }
        }
        
    }, [itemId]);

    const handleAddToCart = () => {
        if (item && selectedBranchId && !itemInCart) {
            const cartItem = new CartItem(item.id, item, "", 1, customizations);
            addToCart(selectedBranchId, cartItem);
            setItemInCart(true);
        }
        else {
            console.error("Item or selected branch ID is not available");
        }

    }

    const handleChangeQuantity = (increase: number) => {
        if (item && selectedBranchId) {
            const currentQuantity = carts[selectedBranchId]?.lookForItem(item.id)?.quantity || 0;
            updateCartItemQuantity(selectedBranchId, item.id, currentQuantity + increase);

            if (currentQuantity + increase <= 0) {
                setItemInCart(false);
            }
        }
    }

    const handleCustomizationsChange = useCallback((customizations: any) => {
        setCustomizations(customizations);
        if (item && selectedBranchId && itemInCart) {
            updateCartItemCustomizations(selectedBranchId, item.id, customizations);
        }
    }, [item, selectedBranchId, itemInCart, updateCartItemCustomizations]);

    return (
        <div className="p-6">
            {/* Cart Button */}
            <Link to={`/cart/${selectedBranchId}${tableParam ? `?table=${tableParam}` : ''}`} className="absolute top-6 right-6 bg-primary text-text-white rounded-full p-2 shadow-lg hover:bg-primary-light transition-colors duration-200">
                <Icon icon="mynaui:cart-solid" className="text-xl" />
            </Link>

            {item ? (
                <div>
                    <h2 className="text-2xl font-bold mb-6 text-color-primary font-heading">{item.name}</h2>
                    <img src={item.image} alt={item.name} className="w-full h-64 object-cover rounded-lg mb-4" />
                    {!item.isAvailable && (
                        <div className="mb-4">
                            <span className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full font-semibold text-sm">Out of Stock</span>
                        </div>
                    )}
                    <p className="text-text-secondary mb-4">{item.description}</p>
                    <p className="text-lg font-semibold text-color-primary">Price:{item.price.toFixed(2)} L.E</p>
                    <p className="text-sm text-text-secondary mt-2">Category: {item.category}</p>
                    <p className="text-sm text-text-secondary mt-2">Preparation Time: {item.preparationTime} minutes</p>
                </div>
            ) : (
                <div className="text-center text-text-secondary">
                    <p>Loading item details...</p>
                </div>
            )}

            <div>
                <ItemCustomizations itemId={itemId!} handleOnChange={handleCustomizationsChange} />
            </div>

            <div className="bg-primary w-full mt-4 bg-color-primary text-text-white rounded-sm overflow-hidden">
                {item && !item.isAvailable ? (
                    <button disabled className="w-full h-full px-4 py-3 cursor-not-allowed bg-gray-300 text-gray-500 flex items-center justify-center">
                        <p>Out of Stock</p>
                        <Icon icon="mynaui:cart-solid" className="ml-2"/>
                    </button>
                ) : itemInCart ? (
                    <div className="flex items-center justify-between px-6 py-3">
                        {/* Change quantity */}
                        <button onClick={() => handleChangeQuantity(-1)}>-</button>
                        <p className="text-text-white">In Cart {carts[selectedBranchId!]?.lookForItem(itemId!)?.quantity || 0}</p>
                        <button onClick={() => handleChangeQuantity(1)}>+</button>
                    </div>
                ) : (
                    <button onClick={handleAddToCart} className="flex items-center justify-center gap-2 hover:bg-primary-light transition-all duration-200 w-full h-full px-4 py-3 cursor-pointer">
                        <p>Add to Cart</p>
                        <Icon icon="mynaui:cart-solid"/>
                    </button>
                )}
            </div>
        </div>
    )
}