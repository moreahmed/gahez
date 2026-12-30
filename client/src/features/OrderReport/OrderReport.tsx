import React from 'react';

export default function OrderReport() {
    // Static data for demonstration
    const order = {
        orderNumber: 12345,
        restaurantName: "Pizza Place",
        orderStatus: "Ready",
        orderDate: "2023-10-01T12:30:00Z",
    };

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6 md:mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading flex items-center">
                        Reported Order
                    </h1>
                    <p className="text-text-secondary text-sm md:text-base mt-1">
                        Track your reported order and its status
                    </p>
                </div>

                <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                    <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                        Order #{order.orderNumber}
                    </h2>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <p className="text-sm text-text-muted">Restaurant</p>
                            <p className="font-semibold text-text-primary">{order.restaurantName}</p>
                        </div>
                        <div className={`flex items-center px-4 py-2 rounded-full font-medium text-sm ${
                            order.orderStatus === "Ready" 
                                ? "bg-green-100 text-green-800" 
                                : "bg-yellow-100 text-yellow-800"
                        }`}>
                            {order.orderStatus}
                        </div>
                    </div>
                    <div className="flex items-center">
                        <div>
                            <p className="text-sm text-text-muted">Order Time</p>
                            <p className="font-semibold text-text-primary">
                                {new Date(order.orderDate).toLocaleString()}
                            </p>
                        </div>
                    </div>
                    <div className="mt-4">
                        <button 
                            type="button"
                            className="w-full bg-primary text-text-white py-2 rounded-lg font-semibold text-lg hover:bg-primary-light transition-all duration-200 shadow-lg"
                        >
                            Mark as Received
                        </button>
                    </div>
                </div>

                {/* Message Box */}
                <div className="mt-6">
                    <h3 className="text-lg font-semibold text-text-primary mb-2">Message</h3>
                    <textarea
                        className="w-full h-24 p-2 border border-border-light rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Add your message here..."
                    ></textarea>
                </div>
            </div>
        </div>
    );
}
