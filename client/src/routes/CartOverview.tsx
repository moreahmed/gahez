import { Link } from "react-router-dom";
import { useCart } from "../features/cart/CartContext";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import api from "../utils/api";
import IBranchInfo from "../interfaces/IBranchInfo";


export default function CartOverview() {
    const { carts } = useCart();
    const [branchesInfo, setBranchesInfo] = useState<Record<string, IBranchInfo>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBranchesInfo();
    }, []);

    const fetchBranchesInfo = async () => {
        try {
            const branchIds = Object.keys(carts);
            branchIds.map(async (branchId) => {
                try {
                    const response = await api.get(`/Branch/info/${branchId}`);
                    setBranchesInfo(prev => ({
                        ...prev,
                        [branchId]: response.data
                    }));
                    return response.data;
                } catch (error) {
                    console.error(`Error fetching branch ${branchId}:`, error);
                    return {
                        id: branchId,
                        name: 'Unknown Branch',
                        isOpen: false
                    };
                }
            });

        } catch (error) {
            console.error('Error fetching branches info:', error);
        } finally {
            setLoading(false);
        }
    };

    const getBranchCartTotal = (branchId: string) => {
        const branchCart = carts[branchId];
        if (!branchCart) return 0;
        
        return branchCart.cartItems.reduce((total, item) => {
            return total + (item.item.price * item.quantity);
        }, 0);
    };

    const getBranchCartItemCount = (branchId: string) => {
        const branchCart = carts[branchId];
        if (!branchCart) return 0;
        
        return branchCart.cartItems.reduce((total, item) => total + item.quantity, 0);
    };

    const activeCarts = Object.keys(carts).filter(branchId => 
        carts[branchId]?.cartItems.length > 0
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-secondary flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <span className="ml-3 text-text-muted">Loading cart information...</span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-secondary">
            {/* Header */}
            <header className="bg-bg-card border-b border-border-light shadow-shadow-sm">
                <div className="max-w-6xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="flex items-center">
                                <div className="w-10 h-10 mr-3">
                                    <img src="/logo.png" alt="Gahez Logo" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-color-primary font-heading">Your Carts</h1>
                                    <p className="text-xs text-text-muted">Review items from different restaurants</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="max-w-4xl mx-auto px-4 py-6">
                {activeCarts.length === 0 ? (
                    <div className="text-center py-12">
                        <Icon icon="mdi:cart-off" className="w-24 h-24 text-text-muted mx-auto mb-6" />
                        <h2 className="text-2xl font-bold text-text-primary mb-4">Your cart is empty</h2>
                        <p className="text-text-secondary mb-6">Add some delicious items to get started!</p>
                        <Link 
                            to="/branches" 
                            className="inline-flex items-center px-8 py-4 bg-color-primary text-white font-semibold rounded-xl hover:bg-primary-light transition-colors duration-200"
                        >
                            <Icon icon="mdi:store" className="w-5 h-5 mr-2" />
                            Browse Restaurants
                        </Link>
                    </div>
                ) : (
                    <div>
                        <div className="mb-6">
                            <h1 className="text-3xl font-bold text-text-primary font-heading mb-2">Your Shopping Carts</h1>
                            <p className="text-text-secondary">
                                You have items in {activeCarts.length} restaurant{activeCarts.length > 1 ? 's' : ''}
                            </p>
                        </div>

                        <div className="space-y-4">
                            {activeCarts.map((branchId) => {
                                const branchInfo = branchesInfo[branchId];
                                const itemCount = getBranchCartItemCount(branchId);
                                const total = getBranchCartTotal(branchId);

                                return (
                                    <div key={branchId} className="bg-bg-card rounded-xl border border-border-light shadow-shadow-sm hover:shadow-shadow-md transition-all duration-200">
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-4 gap-2">
                                                <div className="flex items-center">
                                                    <div>
                                                        <h3 className="text-lg font-bold text-text-primary">
                                                            {`${branchInfo?.restaurantName} - ${branchInfo?.branchAddress}` || 'Loading...'}
                                                        </h3>
                                                        <div className="flex items-center space-x-3 text-sm">
                                                            <span className="flex items-center text-text-secondary">
                                                                <Icon icon="mdi:cart" className="w-4 h-4 mr-1" />
                                                                {itemCount} item{itemCount > 1 ? 's' : ''}
                                                            </span>
                                                            {branchInfo && (
                                                                <span className={`flex items-center ${branchInfo.isOpen ? 'text-green-600' : 'text-red-600'}`}>
                                                                    <Icon icon={branchInfo.isOpen ? "mdi:clock-check" : "mdi:clock-alert"} className="w-4 h-4 mr-1" />
                                                                    {branchInfo.isOpen ? 'Open' : 'Closed'}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-lg font-bold text-text-secondary">
                                                        {total.toFixed(2)} 
                                                    </p>
                                                    <p className="text-xs text-text-muted">Total L.E</p>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex flex-col space-y-3 pt-4 border-t border-border-light">
                                                {/* First Row: Add More Items and View Cart */}
                                                <div className="flex items-center justify-between">
                                                    <Link 
                                                        to={`/branch/${branchId}`}
                                                        className="flex items-center text-color-primary hover:text-primary-light text-sm font-medium"
                                                    >
                                                        <Icon icon="mdi:plus" className="w-4 h-4 mr-1" />
                                                        Add More Items
                                                    </Link>
                                                    <Link 
                                                        to={`/cart/${branchId}`}
                                                        className="px-4 py-2 text-color-primary border-2 border-primary rounded-lg hover:bg-primary hover:text-white transition-colors duration-200 font-medium"
                                                    >
                                                        View Cart
                                                    </Link>
                                                </div>
                                                
                                                {/* Second Row: Checkout */}
                                                <div className="w-full">
                                                    {branchInfo?.isOpen ? (
                                                        <Link 
                                                            to={`/cart/${branchId}`}
                                                            className="block w-full px-4 py-2 bg-primary text-white text-center rounded-lg hover:bg-primary-light transition-colors duration-200 font-medium"
                                                        >
                                                            Checkout
                                                        </Link>
                                                    ) : (
                                                        <button 
                                                            disabled
                                                            className="w-full px-4 py-2 bg-gray-300 text-gray-500 rounded-lg cursor-not-allowed font-medium"
                                                            title="Restaurant is currently closed"
                                                        >
                                                            Checkout
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Continue Shopping */}
                        <div className="mt-8 text-center">
                            <Link 
                                to="/branches" 
                                className="inline-flex items-center px-6 py-3 text-color-primary hover:text-primary-light font-medium"
                            >
                                <Icon icon="mdi:plus" className="w-5 h-5 mr-2" />
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
