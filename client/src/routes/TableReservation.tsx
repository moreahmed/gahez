
import { useNavigate } from "react-router-dom";
function AddOrderButton({ branchId }: { branchId?: string }) {
    const navigate = useNavigate();
    if (!branchId) return null;
    return (
        <button
            className="mb-8 px-6 py-3 bg-primary text-white rounded-lg font-semibold text-base shadow-md hover:bg-primary-light transition-colors flex items-center gap-2 mx-auto w-full"
            onClick={() => navigate(`/branch/${branchId}`)}
        >
            <Icon icon="mdi:plus-circle" className="w-5 h-5" />
            Add another order
        </button>
    );
}

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import TableReservationService from "../features/table-reservation/TableReservation.service";
import IOrder from "../features/order/IOrder";
import { useReservationContext } from "../features/table-reservation/share-reservation/Reservation.context";
import { Icon } from "@iconify/react";
import { QRCodeSVG } from "qrcode.react";


export default function TableReservation() {
    const { reservationId } = useParams();
    const [shareLink, setShareLink] = useState<string | null>(null);
    const [reservationOrders, setReservationOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const { reservationToken } = useReservationContext();

    if (!reservationToken){
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg-secondary">
                <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-8 text-center">
                    <Icon icon="mdi:lock-outline" className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-red-500 mb-2">Access Restricted</h1>
                    <p className="text-text-secondary">Please log in or use a valid reservation link to view orders.</p>
                </div>
            </div>
        );
    }

    useEffect(() => {
        if (!reservationId) return;
        if (!reservationToken) return;
        const shareLink = `${window.location.origin}/reservation/share/${reservationId}?token=${reservationToken}`;
        setShareLink(shareLink);
    }, [reservationId, reservationToken]);

    useEffect(() => {
        if (!reservationId) return;
        setLoading(true);
        const fetchReservationOrders = async () => {
            const orders = await TableReservationService.getReservationOrders(reservationId, reservationToken);
            setReservationOrders(orders);
            setLoading(false);
        };
        fetchReservationOrders();
    }, [reservationToken, reservationId]);

    if (!reservationId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg-secondary">
                <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-8 text-center">
                    <Icon icon="mdi:alert-circle-outline" className="w-12 h-12 text-red-400 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-red-500 mb-2">Invalid Reservation</h1>
                    <p className="text-text-secondary">No reservation ID provided.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading flex items-center">
                        <Icon icon="mdi:table-chair" className="w-7 h-7 mr-3 text-color-primary" />
                        Table Reservation
                    </h1>
                    <p className="text-text-secondary text-sm md:text-base mt-1">
                        View and share your table reservation and see all related orders.
                    </p>
                </div>

                {shareLink && (
                    <div className="bg-white rounded-2xl border-2 border-purple-200 shadow-lg p-8 mb-10 flex flex-col items-center justify-center mx-auto max-w-md">
                        <div className="flex items-center gap-3 mb-6">
                            <Icon icon="mdi:link-variant" className="w-7 h-7 text-purple-500" />
                            <span className="font-semibold text-lg text-purple-700">Reservation QR</span>
                        </div>
                        <div className="flex flex-col items-center">
                            {(() => {
                                let qrValue = shareLink;
                                try {
                                    const url = new URL(shareLink, window.location.origin);
                                    qrValue = window.location.origin + url.pathname + url.search;
                                } catch {}
                                return (
                                    <div className="bg-white p-4 rounded-xl border-2 border-purple-300 shadow-md flex items-center justify-center">
                                        <QRCodeSVG
                                            value={qrValue}
                                            size={220}
                                            bgColor="#fff"
                                            fgColor="#7c3aed"
                                            level="H"
                                        />
                                    </div>
                                );
                            })()}
                            <span className="text-sm text-purple-500 mt-4 font-medium">Scan to open this reservation</span>
                        </div>
                    </div>
                )}

                {reservationToken ? (
                    <>
                        <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                            <Icon icon="mdi:clipboard-list-outline" className="w-6 h-6 mr-2 text-color-primary" />
                            Reservation Orders
                        </h2>


                        {/* Total Amounts Summary */}
                        {reservationOrders.length > 0 && !loading && (
                            <>
                                <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-4 mb-6 flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Icon icon="mdi:calculator" className="w-6 h-6 mr-2 text-color-primary" />
                                        <span className="font-medium text-text-primary">Total of All Orders</span>
                                    </div>
                                    <span className="text-xl font-bold text-color-primary">
                                        {reservationOrders.reduce((sum, o) => sum + o.totalAmount, 0).toFixed(2)} L.E
                                    </span>
                                </div>
                                {/* Add Another Order Button */}
                                <AddOrderButton branchId={reservationOrders[0]?.branchId} />
                            </>
                        )}

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <Icon icon="mdi:food-outline" className="w-24 h-24 text-text-muted mx-auto mb-4 opacity-50 animate-spin" />
                                <p className="text-xl text-text-secondary mb-2">Loading orders...</p>
                                <p className="text-text-muted">Please wait while we fetch reservation orders.</p>
                            </div>
                        ) : reservationOrders.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {reservationOrders.map(order => (
                                    <OrderCard key={order.orderId} order={order} />
                                ))}
                            </div>
                        ) : (
                            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-8 text-center">
                                <Icon icon="mdi:food-off-outline" className="w-16 h-16 text-text-muted mx-auto mb-4" />
                                <p className="text-xl text-text-secondary mb-2">No orders found</p>
                                <p className="text-text-muted">No orders have been placed for this reservation yet.</p>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-8 text-center">
                        <Icon icon="mdi:lock-outline" className="w-16 h-16 text-text-muted mx-auto mb-4" />
                        <p className="text-xl text-text-secondary mb-2">Access Restricted</p>
                        <p className="text-text-muted">Please log in or use a valid reservation link to view orders.</p>
                    </div>
                )}
            </div>
        </div>
    );
}


// --- OrderCard for TableReservation ---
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
                label: order.orderStatus
            };
        }
    };
    const statusConfig = getStatusConfig();

    return (
        <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6 flex flex-col gap-3 hover:shadow-shadow-lg transition-shadow duration-200">
            <div className="flex items-start justify-between mb-2">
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
                    {statusConfig.label}
                </div>
            </div>
            <div className="space-y-2 text-sm">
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
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-light">
                <div className="flex items-center">
                    <Icon icon={order.isPaid ? "mdi:check-circle" : "mdi:clock-outline"} className={`w-4 h-4 mr-2 ${order.isPaid ? "text-green-500" : "text-yellow-500"}`} />
                    <span className={`text-sm font-medium ${order.isPaid ? "text-green-600" : "text-yellow-600"}`}>
                        {order.isPaid ? "Paid" : "Pending Payment"}
                    </span>
                </div>
                <span className="text-lg font-bold text-color-primary">{order.totalAmount.toFixed(2)} L.E</span>
            </div>
        </div>
    );
}


