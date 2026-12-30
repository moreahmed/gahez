import { useParams } from "react-router-dom";
import { useState } from "react";
import { Icon } from "@iconify/react";
import api from "../../utils/api";

export default function DeliverConfirmation() {

    const {orderId} = useParams();
    const [isConfirming, setIsConfirming] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [cancelled, setCancelled] = useState(false);

    const handleConfirmDelivery = async () => {
        setIsConfirming(true);
        try {
            const res = await api.post(`/Order/confirm_deliver/${orderId}`);
            if (res.status === 200) {
                setConfirmed(true);
                setTimeout(() => {
                    // Optionally redirect or update state
                }, 2000);
            }
        } catch (error) {
            console.error('Error confirming delivery:', error);
            alert('Failed to confirm delivery. Please try again later.');
        } finally {
            setIsConfirming(false);
        }
    }

    const handleCancel = async () => {
        setIsCancelling(true);
        try {
            const res = await api.post(`/Order/cancel_deliver/${orderId}`);
            if (res.status === 200) {
                setCancelled(true);
            }
        } catch (error) {
            console.error('Error cancelling delivery:', error);
            alert('Failed to cancel delivery. Please try again later.');
        } finally {
            setIsCancelling(false);
        }
    }

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">
            <div className="max-w-2xl mx-auto">
                
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-primary to-primary-light rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                        <Icon icon="mdi:truck-delivery" className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-text-primary font-heading mb-2">
                        Delivery Confirmation
                    </h1>
                    <p className="text-text-secondary">
                        Order ID: <span className="font-mono font-bold text-color-primary">#{orderId}</span>
                    </p>
                </div>

                {/* Success States */}
                {confirmed && (
                    <div className="bg-bg-card border border-border-light rounded-xl p-6 mb-6 text-center animate-fade-in shadow-shadow-md">
                        <Icon icon="mdi:check-circle" className="w-16 h-16 text-color-primary mx-auto mb-3 animate-bounce" />
                        <h2 className="text-xl font-bold text-text-primary mb-2">Delivery Confirmed!</h2>
                        <p className="text-text-secondary">The delivery has been successfully confirmed.</p>
                    </div>
                )}

                {cancelled && (
                    <div className="bg-bg-card border border-border-light rounded-xl p-6 mb-6 text-center animate-fade-in shadow-shadow-md">
                        <Icon icon="mdi:cancel" className="w-16 h-16 text-text-muted mx-auto mb-3 animate-pulse" />
                        <h2 className="text-xl font-bold text-text-primary mb-2">Delivery Cancelled</h2>
                        <p className="text-text-secondary">The delivery has been cancelled successfully.</p>
                    </div>
                )}

                {/* Main Action Card */}
                {!confirmed && !cancelled && (
                    <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-lg p-6 md:p-8 mb-6">
                        <div className="text-center mb-8">
                            <Icon icon="mdi:help-circle-outline" className="w-12 h-12 text-primary mx-auto mb-4" />
                            <h2 className="text-xl font-bold text-text-primary mb-3">
                                Please confirm the delivery status
                            </h2>
                            <p className="text-text-secondary leading-relaxed">
                                Has the order been successfully delivered to the customer? 
                                Choose the appropriate action below.
                            </p>
                        </div>

                        <div className="space-y-4">
                            {/* Confirm Button */}
                            <button
                                onClick={handleConfirmDelivery}
                                disabled={isConfirming || isCancelling}
                                className={`w-full flex items-center justify-center px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
                                    isConfirming
                                        ? "bg-color-primary bg-opacity-70 text-white cursor-not-allowed"
                                        : "bg-primary hover:bg-primary-light text-white hover:shadow-shadow-lg transform hover:-translate-y-0.5"
                                } ${(isConfirming || isCancelling) ? "opacity-70" : ""}`}
                            >
                                {isConfirming ? (
                                    <>
                                        <Icon icon="mdi:loading" className="w-5 h-5 mr-3 animate-spin" />
                                        Confirming Delivery...
                                    </>
                                ) : (
                                    <>
                                        <Icon icon="mdi:check-circle" className="w-5 h-5 mr-3" />
                                        Confirm Delivery
                                    </>
                                )}
                            </button>

                            {/* Cancel Button */}
                            <button
                                onClick={handleCancel}
                                disabled={isConfirming || isCancelling}
                                className={`w-full flex items-center justify-center px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-200 border-2 ${
                                    isCancelling
                                        ? "bg-bg-secondary border-border-medium text-text-muted cursor-not-allowed"
                                        : "bg-bg-card border-border-medium hover:border-border-dark text-text-primary hover:shadow-shadow-md transform hover:-translate-y-0.5"
                                } ${(isConfirming || isCancelling) ? "opacity-70" : ""}`}
                            >
                                {isCancelling ? (
                                    <>
                                        <Icon icon="mdi:loading" className="w-5 h-5 mr-3 animate-spin" />
                                        Cancelling Delivery...
                                    </>
                                ) : (
                                    <>
                                        <Icon icon="mdi:cancel" className="w-5 h-5 mr-3" />
                                        Cancel Delivery
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Support Section */}
                <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                    <div className="flex items-start">
                        <div className="w-12 h-12 bg-color-primary bg-opacity-10 rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                            <Icon icon="mdi:help-circle" className="w-6 h-6 text-color-primary" />
                        </div>
                        <div>
                            <h3 className="font-bold text-text-primary mb-2">Need Help?</h3>
                            <p className="text-text-secondary text-sm leading-relaxed mb-3">
                                If you're experiencing any issues with the delivery or have questions about this order, 
                                our support team is here to help.
                            </p>
                            <button className="inline-flex items-center px-4 py-2 bg-color-primary hover:bg-primary-light text-white text-sm font-medium rounded-lg transition-colors duration-200">
                                <Icon icon="mdi:headset" className="w-4 h-4 mr-2" />
                                Contact Support
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )

}