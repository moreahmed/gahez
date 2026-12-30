import { useEffect, useState } from "react"
import { useAuth } from "../features/auth/AuthContext"
import IOrder from "../features/order/IOrder";
import api, { setAuthToken } from "../utils/api";
import { Icon } from "@iconify/react";
import { Link } from "react-router-dom";
import HomeNavigationButton from "../components/HomeNavigationButton";

function OrderCard({ order }: { order: IOrder }) {
    const getStatusConfig = () => {
        if (order.orderStatus === "Ready") {
            return {
                bgColor: "bg-green-100",
                textColor: "text-green-800",
                icon: "mdi:check-circle",
                label: "Ready"
            };
        } else {
            return {
                bgColor: "bg-yellow-100",
                textColor: "text-yellow-800",
                icon: "mdi:clock-outline",
                label: "Queued"
            };
        }
    };

    const statusConfig = getStatusConfig();

    return (
        <Link to={`/orders/${order.orderId}`} className="block">
            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6 hover:shadow-shadow-lg transition-shadow duration-200">
                
                {/* Order Header */}
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-bold text-text-primary flex items-center">
                            <Icon icon="mdi:store" className="w-5 h-5 mr-2 text-color-primary" />
                            {order.restaurantName}
                        </h3>
                        {order.orderNumber != null && (
                            <p className="text-sm text-text-muted">Order #{order.orderNumber}</p>
                        )}
                    </div>
                    <div className={`flex items-center px-3 py-1 ${statusConfig.bgColor} ${statusConfig.textColor} text-sm font-medium rounded-full`}>
                        <Icon icon={statusConfig.icon} className="w-4 h-4 mr-1" />
                        {order.orderStatus}
                    </div>
                </div>

                {/* Order Details */}
                <div className="space-y-3 text-sm">
                    <div className="flex items-center text-text-secondary">
                        <Icon icon={order.orderType === "Dine In" ? "mdi:silverware-fork-knife" : order.orderType === "Takeaway" ? "mdi:shopping-outline" : "mdi:truck-delivery-outline"} className="w-4 h-4 mr-2" />
                        {order.orderType}
                    </div>
                    <div className="flex items-center text-text-secondary">
                        <Icon icon="mdi:calendar" className="w-4 h-4 mr-2" />
                        {new Date(order.orderDate).toLocaleDateString()}
                    </div>
                    <div className="flex items-center text-text-secondary">
                        <Icon icon={order.paymentMethod === "Cash" ? "mdi:cash" : "mdi:credit-card"} className="w-4 h-4 mr-2" />
                        {order.paymentMethod}
                    </div>
                    {order.tableNumber && (
                        <div className="flex items-center text-text-secondary">
                            <Icon icon="mdi:table-chair" className="w-4 h-4 mr-2" />
                            Table {order.tableNumber}
                        </div>
                    )}
                </div>

                {/* Payment Status */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-light">
                    <div className="flex items-center">
                        <Icon icon={order.isPaid ? "mdi:check-circle" : "mdi:clock-outline"} className={`w-4 h-4 mr-2 ${order.isPaid ? "text-green-500" : "text-yellow-500"}`} />
                        <span className={`text-sm font-medium ${order.isPaid ? "text-green-600" : "text-yellow-600"}`}>
                            {order.isPaid ? "Paid" : "Pending Payment"}
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}

export default function Orders() {

    const { user, token } = useAuth();
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [activeTab, setActiveTab] = useState<'ready' | 'queued'>('ready');

    const readyOrders = orders.filter(order => order.orderStatus === "Ready");
    const queuedOrders = orders.filter(order => order.orderStatus === "Queued" || order.orderStatus === "InProgress" || order.orderStatus === "Pending");

    useEffect(()=>{
        const fetchOrders = async () => {
            if (!user || !token) return;

            setAuthToken(token);
            const response = await api.get(`/Order/customer`);
            if (response.status !== 200) {
                console.error("Failed to fetch orders:", response.statusText);
                return;
            }

            setOrders(response.data);
        }

        fetchOrders();
    }, [user]);

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">

            <HomeNavigationButton pos={{xi: 15, y: 15}} />

            <div className="max-w-6xl mx-auto">

                <div className="mb-6 md:mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading flex items-center">
                        My Orders
                    </h1>
                    <p className="text-text-secondary text-sm md:text-base mt-1">
                        View your order history and details
                    </p>
                </div>

                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Icon icon="mdi:food-off-outline" className="w-24 h-24 text-text-muted mx-auto mb-4" />
                        <p className="text-xl text-text-secondary mb-2">No orders yet</p>
                        <p className="text-text-muted">Your order history will appear here once you place your first order.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        
                        {/* Tab Navigation */}
                        <div className="flex space-x-1 bg-bg-card rounded-xl border border-border-light p-1">
                            <button
                                onClick={() => setActiveTab('ready')}
                                className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                                    activeTab === 'ready'
                                        ? 'bg-green-100 text-green-800 shadow-sm'
                                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
                                }`}
                            >
                                <Icon icon="mdi:check-circle" className="w-5 h-5 mr-2" />
                                Ready Orders
                                <span className="ml-2 px-2 py-1 bg-green-500 text-white text-xs font-medium rounded-full">
                                    {readyOrders.length}
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('queued')}
                                className={`flex-1 flex items-center justify-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                                    activeTab === 'queued'
                                        ? 'bg-yellow-100 text-yellow-800 shadow-sm'
                                        : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'
                                }`}
                            >
                                <Icon icon="mdi:clock-outline" className="w-5 h-5 mr-2" />
                                Queued Orders
                                <span className="ml-2 px-2 py-1 bg-yellow-500 text-white text-xs font-medium rounded-full">
                                    {queuedOrders.length}
                                </span>
                            </button>
                        </div>

                        {/* Tab Content */}
                        <div className="min-h-[400px]">
                            {activeTab === 'ready' ? (
                                /* Ready Orders Content */
                                <div className="space-y-4">
                                    {readyOrders.length === 0 ? (
                                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-12 text-center">
                                            <Icon icon="mdi:clock-check-outline" className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                            <p className="text-xl text-text-secondary mb-2">No ready orders</p>
                                            <p className="text-text-muted">Orders ready for pickup or serving will appear here.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {readyOrders.map(order => (
                                                <OrderCard key={order.orderId} order={order} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                /* Queued Orders Content */
                                <div className="space-y-4">
                                    {queuedOrders.length === 0 ? (
                                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-12 text-center">
                                            <Icon icon="mdi:chef-hat" className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                            <p className="text-xl text-text-secondary mb-2">No queued orders</p>
                                            <p className="text-text-muted">Orders being prepared will appear here.</p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {queuedOrders.map(order => (
                                                <OrderCard key={order.orderId} order={order} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )

}