import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import IOrder from "../features/order/IOrder";
import api from "../utils/api";
import { Icon } from "@iconify/react";
import AuthCodeInput from "../features/2FA/TwoFA";
import OrderCustomization from "../features/customizations/models/OrderCustomization.Model";
import CustomizationService from "../features/customizations/CustomizationService";
import TableReservationService from "../features/table-reservation/TableReservation.service";
import { useReservationContext } from "../features/table-reservation/share-reservation/Reservation.context";
import ShareReservationService from "../features/table-reservation/share-reservation/ShareReservation.Service";

export default function Order(){

    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<IOrder | null>(null);
    const [customization, setCustomization] = useState<OrderCustomization | null>(null);
    const [reservationId, setReservationId] = useState<string | null>(null);
    const [taxFee, setTaxFee] = useState(0);
    const { openReservation } = useReservationContext();
    const navigate = useNavigate();
    
    // const [remainingTime, setRemainingTime] = useState<string | null>(null);
    // const [isOverTime, setIsOverTime] = useState(false);

    if (!orderId) {
        return <div>Error: Order ID is missing.</div>;
    }

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const response = await api(`/Order/detailed/${orderId}`);
                await fetchTaxFee(response.data.branchId);
                setOrder(response.data);
            } catch (error) {
                console.error("Error fetching order:", error);
            }
        };

        const fetchReservationId = async () => {
            try {
                const id = await TableReservationService.getReservationOfOrder(orderId);
                setReservationId(id);
            } catch (err) {
                console.error("Error fetching reservation ID:", err);
            }
        };

        const fetchTaxFee = async (branchId: string) => {
            try {
                const response = await api.get(`/OrderTax/get-by-branch/${branchId}`);
                setTaxFee(response.data.tax);
            } catch (err) {
                console.error("Error fetching tax fee:", err);
            }
        };

        fetchOrder();
        fetchReservationId();
    }, [orderId]);

    const handleOpeningReservationGroup = async () => {
        if(reservationId){
            try {
                const shareLink = await ShareReservationService.generateShareLink(reservationId);
                const token = ShareReservationService.extractTokenFromLink(shareLink);
                if (!token) throw new Error("Invalid share link, token not found");
                openReservation(token);

                navigate(`/reservation/${reservationId}`);
            } catch (err) {
                console.error("Error fetching reservation token:", err);
            }
        }
    };

    useEffect(()=> {
        if(order){
            const fetchCustomization = async () => {
                try {
                    const customization = await CustomizationService.getOrderCustomizations(order.orderId);
                    setCustomization(new OrderCustomization(customization));
                } catch (error) {
                    console.error("Error fetching customization:", error);
                }
            };

            fetchCustomization();
        }
    }, [order]);

    useEffect(() => {
        if (order == null) return;

        const fetchEstimatedTime = async () => {
            try {
                const response = await api(`/Order/branch/${order.branchId}/estimated_time/${orderId}`);
                const estimatedTime = response.data.estimatedTime;
                if (estimatedTime !== null) {
                    // if (estimatedTime < 0) {
                    //     setRemainingTime("Please wait a little");
                    //     setIsOverTime(true);
                    // } else {
                    //     setRemainingTime(`${estimatedTime} min`);
                    //     setIsOverTime(false);
                    // }
                }
            } catch (error) {
                console.error("Error fetching estimated time:", error);
            }
        };

        fetchEstimatedTime();
    }, [order]);

    const handleCancelOrder = async () => {
        if ((order?.orderStatus === "Queued" || order?.orderStatus === "Pending") && orderId) {
            try {
                await api.put(`/Order/cancel/${orderId}`); // Mock API call to cancel the order
                console.log("Order cancelled successfully");
            } catch (error) {
                console.error("Error cancelling order:", error);
            }
        } else {
            console.log("Order cannot be cancelled as it is being prepared mf");
        }
    };

    const handleAuthCodeSubmit = async (code: string) => {
        try {
            const res = await api.put('/BranchAttendance/confirm-table', {
                branchId: order?.branchId,
                orderId: order?.orderId,
                tableNumber: order?.tableNumber,
                authCode: code
            });

            if (res.status === 200) {
                const response = await api(`/Order/detailed/${orderId}`);
                setOrder(response.data);
            }
        }
        catch(err){
            console.error("Error submitting auth code:", err);
        }
    };

    return (
        <div className="min-h-screen bg-bg-secondary p-5 md:p-6">
            <div className="max-w-4xl mx-auto">
                
                {/* Header */}
                <div className="mb-6 md:mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading flex items-center">
                        Order Details
                    </h1>
                    <p className="text-text-secondary text-sm md:text-base mt-1">
                        Track your order status and details
                    </p>
                </div>

                {order ? (
                    <div className="space-y-6">
                        
                        {/* Estimated Time Card - Special Design */}
                        <div className={`relative rounded-2xl p-4 sm:p-6 text-white shadow-xl overflow-hidden bg-gradient-to-r ${
                            order.orderStatus === "Pending" ? "from-gray-400 to-gray-500" :
                            order.orderStatus === "Queued" ? "from-orange-400 to-accent" :
                            order.orderStatus === "InProgress" ? "from-primary to-primary-light" :
                            order.orderStatus === "Ready" ? "from-green-500 to-green-600" : 
                            order.orderStatus === "Cancelled" ? "from-red-400 to-red-500" :
                            "from-gray-400 to-gray-500"
                        }`}>

                            <div className="absolute top-0 right-0 w-20 h-20 sm:w-32 sm:h-32 bg-white opacity-10 rounded-full -mr-10 sm:-mr-16 -mt-10 sm:-mt-16"></div>

                            <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 bg-white opacity-5 rounded-full -ml-8 sm:-ml-12 -mb-8 sm:-mb-12"></div>

                            <div className="relative z-10">

                                <div className="flex items-center mb-2">
                                    <Icon 
                                        icon={
                                            order.orderStatus === "Pending" ? "mdi:clock-outline" :
                                            order.orderStatus === "Queued" ? "mdi:clipboard-list-outline" :
                                            order.orderStatus === "InProgress" ? "mdi:chef-hat" :
                                            order.orderStatus === "Ready" ? "mdi:check-circle" :
                                            order.orderStatus === "Cancelled" ? "mdi:close-circle-outline" :
                                              "mdi:clock-time-four-outline"} 
                                        className={`w-5 h-5 sm:w-6 sm:h-6 mr-2 sm:mr-3 flex-shrink-0 ${
                                            order.orderStatus === "Pending" ? "animate-spin" :
                                            order.orderStatus === "Queued" ? "animate-pulse" :
                                            order.orderStatus === "InProgress" ? "animate-pulse" :
                                            order.orderStatus === "Ready" ? "animate-bounce" : 
                                            order.orderStatus === "Cancelled" ? "animate-shake" : 
                                            "animate-pulse"
                                        }`} 
                                    />
                                    <h2 className="text-base sm:text-lg font-semibold">
                                        {
                                            order.orderStatus === "Pending" ? "Waiting to be Confirmed" :
                                            order.orderStatus === "Queued" ? "Order Queued" :
                                            order.orderStatus === "InProgress" ? "Order Being Prepared" :
                                            order.orderStatus === "Ready" ? "Order Ready!" : 
                                            order.orderStatus === "Cancelled" ? "Order Cancelled" :
                                            "Order Status Unknown"
                                        }
                                    </h2>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
                                    {
                                        order.orderStatus === "Pending" ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                            <span className="text-2xl sm:text-3xl font-bold">Pending</span>
                                            <div className="flex items-center text-xs sm:text-sm opacity-90">
                                                <Icon icon="mdi:clock-alert" className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 animate-pulse flex-shrink-0" />
                                                <span>Waiting for confirmation</span>
                                            </div>
                                        </div>
                                    ) : order.orderStatus === "Queued" ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                            <span className="text-2xl sm:text-3xl font-bold">Queued</span>
                                            <div className="flex items-center text-xs sm:text-sm opacity-90">
                                                <Icon icon="mdi:clock-alert" className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 animate-pulse flex-shrink-0" />
                                                <span>Waiting in line</span>
                                            </div>
                                        </div>
                                    ) : order.orderStatus === "InProgress" ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                            <span className="text-2xl sm:text-3xl font-bold">In Progress</span>
                                            <div className="flex items-center text-xs sm:text-sm opacity-90">
                                                <Icon icon="mdi:chef-hat" className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 animate-pulse flex-shrink-0" />
                                                <span>Preparing your order</span>
                                            </div>
                                        </div>
                                    ) : order.orderStatus === "Ready" ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                            <span className="text-2xl sm:text-3xl font-bold">Ready</span>
                                            <div className="flex items-center text-xs sm:text-sm opacity-90">
                                                <Icon icon="mdi:party-popper" className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 animate-pulse flex-shrink-0" />
                                                <span>Pick up your order now!</span>
                                            </div>
                                        </div>
                                    )
                                    : order.orderStatus === "Cancelled" ? (
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                            <span className="text-2xl sm:text-3xl font-bold">Cancelled</span>
                                            <div className="flex items-center text-xs sm:text-sm opacity-90">
                                                <Icon icon="mdi:cancel" className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2 animate-pulse flex-shrink-0" />
                                                <span>Your order has been cancelled.</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            {/* <span className="text-2xl sm:text-3xl font-bold mr-2">
                                                {remainingTime || "..."}
                                            </span> */}
                                            <span className="text-2xl sm:text-3xl font-bold">Unknown Status</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {order?.orderStatus === "Pending" && 
                            <div>
                                <AuthCodeInput onSubmit={handleAuthCodeSubmit} />
                            </div>
                        }

                        {/* Order Info Card */}
                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                                <h2 className="text-lg sm:text-xl font-bold text-text-primary flex items-center">
                                    <Icon icon="mdi:information-outline" className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-color-primary flex-shrink-0" />
                                    Order Information
                                </h2>
                                <div className={`flex items-center px-3 sm:px-4 py-2 rounded-full font-medium text-xs sm:text-sm self-start sm:self-auto ${
                                    order.orderStatus === "Ready" 
                                        ? "bg-green-100 text-green-800" 
                                        : "bg-yellow-100 text-yellow-800"
                                }`}>
                                    <Icon 
                                        icon={order.orderStatus === "Ready" ? "mdi:check-circle" : "mdi:clock-outline"} 
                                        className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 flex-shrink-0" 
                                    />
                                    <span className="truncate">{order.orderStatus}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="flex items-center">
                                        <Icon icon="mdi:store" className="w-5 h-5 mr-3 text-color-primary" />
                                        <div>
                                            <p className="text-sm text-text-muted">Cafe</p>
                                            <p className="font-semibold text-text-primary">{order.restaurantName}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center">
                                        <Icon 
                                            icon={order.orderType === "Dine In" ? "mdi:silverware-fork-knife" : 
                                                  order.orderType === "Take Away" ? "mdi:shopping-outline" : 
                                                  "mdi:truck-delivery-outline"} 
                                            className="w-5 h-5 mr-3 text-color-primary" 
                                        />
                                        <div>
                                            <p className="text-sm text-text-muted">Order Type</p>
                                            <p className="font-semibold text-text-primary">{order.orderType}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center">
                                        <Icon 
                                            icon={order.paymentMethod === "Cash" ? "mdi:cash" : "mdi:credit-card"} 
                                            className="w-5 h-5 mr-3 text-color-primary" 
                                        />
                                        <div>
                                            <p className="text-sm text-text-muted">Payment Method</p>
                                            <p className="font-semibold text-text-primary">{order.paymentMethod}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center">
                                        <Icon icon="mdi:calendar-clock" className="w-5 h-5 mr-3 text-color-primary" />
                                        <div>
                                            <p className="text-sm text-text-muted">Order Time</p>
                                            <p className="font-semibold text-text-primary">
                                                {new Date(order.orderDate).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {order.orderNumber != null && (
                                <div className="mt-6 pt-6 border-t border-border-light">
                                    <div className="flex items-center">
                                        <Icon icon="mdi:barcode" className="w-5 h-5 mr-3 text-color-primary" />
                                        <div>
                                            <p className="text-sm text-text-muted">Order Number</p>
                                            <p className="font-bold text-lg text-color-primary">#{order.orderNumber}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {order.tableNumber && (
                                <div className="mt-4">
                                    <div className="flex items-center">
                                        <Icon icon="mdi:table-chair" className="w-5 h-5 mr-3 text-color-primary" />
                                        <div>
                                            <p className="text-sm text-text-muted">Table Number</p>
                                            <p className="font-semibold text-text-primary">Table {order.tableNumber}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Reservation Navigation Button */}
                        {reservationId && (
                            <button
                                className="px-6 py-3 border border-primary rounded-lg font-semibold text-base shadow-md hover:bg-primary-light transition-colors flex items-center gap-2 w-full"
                                onClick={() => handleOpeningReservationGroup()}
                            >
                                <Icon icon="mdi:table-chair" className="w-5 h-5" />
                                Open Reservation Group
                            </button>
                        )}

                        {/* Order Items Card */}
                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                            <h2 className="text-xl font-bold text-text-primary mb-6 flex items-center">
                                <Icon icon="mdi:food" className="w-6 h-6 mr-2 text-color-primary" />
                                Order Items
                                <span className="ml-3 px-3 py-1 bg-color-primary text-white text-sm font-medium rounded-full">
                                    {order.orderItems.length} {order.orderItems.length === 1 ? 'item' : 'items'}
                                </span>
                            </h2>
                            
                            <div className="space-y-4">
                                {order.orderItems.map((item, index) => {
                                    const subtotalBeforeTax = item.item.price * item.quantity;
                                    const subtotalAfterTax = subtotalBeforeTax + (subtotalBeforeTax * taxFee);
                                    
                                    return (
                                        <div 
                                            key={item.item.id} 
                                            className="p-4 bg-bg-secondary rounded-lg hover:shadow-md transition-shadow duration-200"
                                            style={{animationDelay: `${index * 0.1}s`}}
                                        >
                                            {/* Mobile and Desktop Layout */}
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                {/* Item Info */}
                                                <div className="flex items-center flex-1">
                                                    <div className="w-12 h-12 bg-color-primary bg-opacity-10 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                                                        <Icon icon="mdi:food-variant" className="w-6 h-6 text-color-primary" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="font-semibold text-text-primary truncate">{item.item.name}</h3>
                                                        <p className="text-sm text-text-muted">
                                                            {item.item.price.toFixed(2)} L.E each
                                                        </p>
                                                    </div>
                                                </div>
                                                
                                                {/* Quantity and Price Info */}
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                                                    {/* Quantity */}
                                                    <div className="flex items-center sm:justify-center">
                                                        <span className="text-sm text-text-muted mr-2">Qty:</span>
                                                        <span className="font-bold text-color-primary text-lg">{item.quantity}</span>
                                                    </div>
                                                    
                                                    {/* Price Details */}
                                                    <div className="text-left sm:text-right min-w-0">
                                                        <p className="font-medium text-text-primary text-sm">
                                                            {subtotalBeforeTax.toFixed(2)} L.E (before tax)
                                                        </p>
                                                        <p className="font-semibold text-text-primary">
                                                            {subtotalAfterTax.toFixed(2)} L.E (after tax)
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {customization && customization.items[item.itemId] && (
                                                <div className="mt-4 p-3 bg-bg-secondary rounded-xl border border-border-light w-full">
                                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                                        <span className="text-xs font-semibold text-color-primary flex-shrink-0">Customizations:</span>
                                                        <div className="flex flex-wrap gap-2">
                                                            {Object.keys(customization.items[item.itemId]).map((custKey, custIndex) => (
                                                                <span key={custIndex} className="inline-block px-2 sm:px-3 py-1 rounded-full bg-color-primary/10 text-color-primary text-xs font-medium border border-color-primary">
                                                                    {custKey}: {customization.items[item.itemId][custKey]}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                        </div>
                                    );
                                })}
                            </div>

                            {/* Order Total */}
                            <div className="mt-6 pt-6 border-t border-border-light">
                                <div className="space-y-3">
                                    {/* Subtotal (before tax) */}
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                        <div className="flex items-center">
                                            <Icon icon="mdi:calculator-variant" className="w-5 h-5 mr-2 text-color-primary flex-shrink-0" />
                                            <span className="text-sm sm:text-base font-medium text-text-primary">Subtotal (before tax)</span>
                                        </div>
                                        <span className="text-base sm:text-lg font-semibold text-text-primary ml-7 sm:ml-0">
                                            {(order.totalAmount * (1 - taxFee)).toFixed(2)} L.E
                                        </span>
                                    </div>
                                    
                                    {/* Tax */}
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                                        <div className="flex items-center">
                                            <Icon icon="mdi:percent" className="w-5 h-5 mr-2 text-color-primary flex-shrink-0" />
                                            <span className="text-sm sm:text-base font-medium text-text-primary">Tax ({(taxFee*100).toFixed(1)}%)</span>
                                        </div>
                                        <span className="text-base sm:text-lg font-semibold text-text-primary ml-7 sm:ml-0">
                                            +{(order.totalAmount * (taxFee)).toFixed(2)} L.E
                                        </span>
                                    </div>
                                    
                                    {/* Total (after tax) */}
                                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 pt-3 border-t border-border-light">
                                        <div className="flex items-center">
                                            <Icon icon="mdi:calculator" className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-color-primary flex-shrink-0" />
                                            <span className="text-base sm:text-lg font-bold text-text-primary">Total Amount (after tax)</span>
                                        </div>
                                        <span className="text-xl sm:text-2xl font-bold text-color-primary ml-7 sm:ml-0">
                                            {order.totalAmount.toFixed(2)} L.E
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Status Card */}
                        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                            <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                                <Icon icon="mdi:credit-card-outline" className="w-6 h-6 mr-2 text-color-primary" />
                                Payment Status
                            </h2>
                            
                            <div className={`flex items-center p-4 rounded-lg ${
                                order.isPaid 
                                    ? "bg-green-50 border border-green-200" 
                                    : "bg-yellow-50 border border-yellow-200"
                            }`}>
                                <Icon 
                                    icon={order.isPaid ? "mdi:check-circle" : "mdi:clock-outline"} 
                                    className={`w-8 h-8 mr-4 ${
                                        order.isPaid ? "text-green-500" : "text-yellow-500"
                                    }`} 
                                />
                                <div>
                                    <p className={`font-semibold ${
                                        order.isPaid ? "text-green-700" : "text-yellow-700"
                                    }`}>
                                        {order.isPaid ? "Payment Complete" : "Payment Pending"}
                                    </p>
                                    <p className="text-sm text-text-muted">
                                        {order.isPaid 
                                            ? "Your payment has been processed successfully" 
                                            : "Payment will be processed upon order completion"
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Cancel Order Button */}
                        {(order?.orderStatus === "Queued" || order?.orderStatus === "Pending") && (
                            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                                <button 
                                    type="button"
                                    onClick={handleCancelOrder}
                                    className="w-full bg-red-500 text-text-white py-4 rounded-lg font-semibold text-lg hover:bg-red-600 transition-all duration-200 shadow-lg flex items-center justify-center"
                                >
                                    Cancel Order
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="animate-spin w-16 h-16 border-4 border-color-primary border-t-transparent rounded-full mx-auto mb-6"></div>
                        <Icon icon="mdi:food-outline" className="w-24 h-24 text-text-muted mx-auto mb-4 opacity-50" />
                        <p className="text-xl text-text-secondary mb-2">Loading order details...</p>
                        <p className="text-text-muted">Please wait while we fetch your order information</p>
                    </div>
                )}
            </div>
        </div>
    )
}