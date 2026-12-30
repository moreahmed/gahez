import { Link, useParams, useSearchParams } from "react-router-dom";
import { useCart } from "../features/cart/CartContext";
import { useEffect, useState } from "react";
import api from "../utils/api";
import { Icon } from "@iconify/react";

export default function Cart(){

    const { branchId } = useParams<{ branchId: string }>();
    const [isBranchOpen, setIsBranchOpen] = useState<boolean | null>(null);
    const [taxFee, setTaxFee] = useState(0);
    const [checkingBranchStatus, setCheckingBranchStatus] = useState(true);
    const [searchParams] = useSearchParams();
    const tableParam = searchParams.get("table");

    if (!branchId) {
        return (
            <div className="min-h-screen bg-bg-secondary flex items-center justify-center p-6">
                <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-4 text-error" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <h2 className="text-xl font-bold text-text-primary mb-2">Error</h2>
                    <p className="text-text-secondary">Branch ID is missing.</p>
                </div>
            </div>
        );
    }

    const {carts, updateCartItemQuantity, removeFromCart} = useCart();

    const cartItems = carts[branchId]?.cartItems || [];

    const totalAmount = cartItems.reduce((total, item) => total + (item.item.price * item.quantity), 0);
    const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);

    // Check if branch is open
    useEffect(() => {
        const checkBranchStatus = async () => {
            if (!branchId) return;
            
            try {
                setCheckingBranchStatus(true);
                const response = await api.get(`/Branch/is-open/${branchId}`);
                setIsBranchOpen(response.data);
            } catch (error) {
                console.error("Error checking branch status:", error);
                setIsBranchOpen(false); // Default to closed on error
            } finally {
                setCheckingBranchStatus(false);
            }
        };

        const fetchTaxFee = async () => {
            try {
                const response = await api.get(`/OrderTax/get-by-branch/${branchId}`);
                if (response.status === 200) {
                    setTaxFee(response.data.tax);
                }
            } catch (error) {
                console.error("Error fetching tax fee:", error);
            }
        };

        fetchTaxFee();

        checkBranchStatus();
    }, [branchId]);

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6 md:mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading mb-2">
                        Your Cart
                    </h1>
                    <p className="text-text-secondary text-sm md:text-base">
                        {totalItems > 0 ? `${totalItems} item${totalItems > 1 ? 's' : ''} in your cart` : 'Your cart is empty'}
                    </p>
                </div>

                {cartItems.length > 0 ? (
                    <div className="space-y-6">
                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-4 md:p-6">
                            <div className="space-y-4">
                                {cartItems.map(item => (
                                    <div key={item.itemId} className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 md:p-4 border border-border-light rounded-lg bg-bg-secondary">
                                        {item.item.image && (
                                            <div className="flex-shrink-0">
                                                <img 
                                                    src={item.item.image} 
                                                    alt={item.item.name}
                                                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover mx-auto sm:mx-0"
                                                />
                                            </div>
                                        )}
                                        
                                        <div className="flex-1 min-w-0 text-center sm:text-left">
                                            <h3 className="text-base md:text-lg font-semibold text-text-primary truncate">
                                                {item.item.name}
                                            </h3>
                                            <p className="text-text-muted text-sm mt-1">
                                                {item.item.price.toFixed(2)} L.E each
                                            </p>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-center sm:text-right">
                                            {/* Quantity Controls */}
                                            <div className="flex items-center justify-center sm:justify-end space-x-3">
                                                <button
                                                    onClick={() => updateCartItemQuantity(branchId, item.itemId, item.quantity - 1)}
                                                    className="w-8 h-8 rounded-full bg-bg-secondary border-2 border-border-light text-text-secondary flex items-center justify-center hover:border-color-primary hover:text-primary transition-all duration-200"
                                                >
                                                    <Icon icon="mdi:minus" className="w-4 h-4" />
                                                </button>
                                                <span className="text-text-primary font-semibold text-base min-w-[2rem] text-center px-3 py-1 bg-bg-secondary rounded-lg border border-border-light">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    onClick={() => updateCartItemQuantity(branchId, item.itemId, item.quantity + 1)}
                                                    className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-light transition-all duration-200 shadow-sm"
                                                >
                                                    <Icon icon="mdi:plus" className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="flex items-center justify-center sm:justify-end gap-3">
                                                {/* Remove Button */}
                                                <button
                                                    onClick={() => removeFromCart(branchId, item.itemId)}
                                                    className="w-8 h-8 rounded-lg bg-bg-secondary border border-border-light text-text-muted hover:text-error hover:border-error transition-all duration-200 flex items-center justify-center"
                                                    title="Remove item"
                                                >
                                                    <Icon icon="mdi:delete-outline" className="w-4 h-4" />
                                                </button>

                                                {/* Price */}
                                                <div className="flex-shrink-0">
                                                    <p className="text-lg font-bold text-color-primary">
                                                        {(item.item.price * item.quantity).toFixed(2)} L.E
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Add More Items Button */}
                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-4 md:p-6">
                            <Link 
                                to={`/branch/${branchId}?${tableParam ? `table=${tableParam}` : ''}`}
                                className="w-full flex items-center justify-center space-x-2 bg-bg-secondary text-text-primary border border-border-light py-3 md:py-4 rounded-lg font-medium text-base md:text-lg hover:bg-color-primary hover:text-white hover:border-color-primary transition-all duration-200"
                            >
                                <Icon icon="mdi:plus-circle-outline" className="w-5 h-5" />
                                <span>Add More Items</span>
                            </Link>
                        </div>

                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-4 md:p-6">
                            <h2 className="text-lg md:text-xl font-bold text-text-primary mb-4">Order Summary</h2>
                            
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-text-secondary text-sm md:text-base">Subtotal</span>
                                    <span className="text-text-primary font-medium text-sm md:text-base">{totalAmount.toFixed(2)} L.E</span>
                                </div>
                                
                                <div className="flex justify-between items-center">
                                    <span className="text-text-secondary text-sm md:text-base">Tax</span>
                                    <span className="text-text-primary font-medium text-sm md:text-base">{taxFee*100} %</span>
                                </div>
                                
                                <div className="border-t border-border-light pt-3 mt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-base md:text-lg font-bold text-text-primary">Total</span>
                                        <span className="text-lg md:text-xl font-bold text-color-primary">{(totalAmount + (totalAmount * taxFee)).toFixed(2)} L.E</span>
                                    </div>
                                </div>
                            </div>

                            {/* Branch Status Check */}
                            {checkingBranchStatus ? (
                                <div className="w-full mt-6 bg-bg-secondary py-3 md:py-4 rounded-lg font-medium text-base md:text-lg text-center flex items-center justify-center border border-border-light">
                                    <div className="animate-spin w-5 h-5 border-2 border-color-primary border-t-transparent rounded-full mr-3"></div>
                                    <span className="text-text-secondary">Checking availability...</span>
                                </div>
                            ) : isBranchOpen === false ? (
                                <div className="mt-6 space-y-3">
                                    <div className="flex items-center justify-center space-x-2 bg-bg-secondary border border-border-light text-text-primary px-4 py-3 rounded-lg">
                                        <Icon icon="mdi:clock-outline" className="w-5 h-5 text-warning" />
                                        <span className="font-medium">Branch is currently closed</span>
                                    </div>
                                    <button 
                                        disabled
                                        className="w-full bg-bg-secondary text-text-muted py-3 md:py-4 rounded-lg font-medium text-base md:text-lg cursor-not-allowed border border-border-light"
                                    >
                                        Checkout Unavailable
                                    </button>
                                    <p className="text-center text-sm text-text-secondary">
                                        You can place orders when the branch reopens
                                    </p>
                                </div>
                            ) : (
                                <Link 
                                    to={`/checkout/${branchId}${tableParam ? `?table=${tableParam}` : ''}`}
                                    className="w-full mt-6 bg-color-primary bg-primary text-white py-3 md:py-4 rounded-lg font-semibold text-base md:text-lg hover:bg-color-primary-light transition-all duration-200 shadow-lg flex items-center justify-center"
                                >
                                    Proceed to Checkout
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-8 md:p-12 text-center">
                        <div className="mb-6">
                            <svg className="w-16 h-16 md:w-24 md:h-24 mx-auto text-text-muted" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                            </svg>
                        </div>
                        <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-4">Your cart is empty</h2>
                        <p className="text-text-secondary mb-6 text-sm md:text-base max-w-md mx-auto">
                            Looks like you haven't added any items to your cart yet.
                        </p>
                        <button 
                            onClick={() => window.history.back()}
                            className="bg-color-primary text-text-white px-6 md:px-8 py-3 rounded-lg font-semibold text-sm md:text-base hover:bg-color-primary-light transition-all duration-200"
                        >
                            Continue Shopping
                        </button>
                    </div>
                )}
            </div>
        </div>
    )

}