import { useEffect, useState } from "react";
import InstapayProfile from "../external-payment/instapay/InstapayProfile";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import api, { setAuthToken } from "../../utils/api";
import IBranchInfo from "../../interfaces/IBranchInfo";
import { useCart } from "../cart/CartContext";
import OrderPlacement from "./OrderPlacement";
import { useAuth } from "../auth/AuthContext";
import IOrder from "./IOrder";
import ExternalPaymentService from "../external-payment/ExternalPayment.service";
import { useReservationContext } from "../table-reservation/share-reservation/Reservation.context";
import { Icon } from "@iconify/react/dist/iconify.js";

enum OrderType {
  DineIn = 0,
  TakeAway = 1,
  Delivery = 2
}

interface ICheckoutFormProps {
  orderType: { value: string };
  tables?: { value: number };
  customerName: { value: string };
  customerPhone: { value: string };
  paymentMethod: { value: string };
}

// Location Verification Component
const LocationVerification = () => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 text-center mb-6">
      <p className="text-gray-700">
        Location access is a must please allow location access for this website.
      </p>
    </div>
  );
};

// Location Distance Check Component
interface LocationDistanceProps {
  isTooFar: boolean;
  onFindNearestBranch: () => void;
  error?: string;
}

const LocationDistanceCheck = ({ isTooFar, onFindNearestBranch, error }: LocationDistanceProps) => {
  if (!isTooFar) return null;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 text-center mb-6">
      <div className="flex flex-col items-center space-y-4">
        <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-800">You're too far from this branch</h3>
        <p className="text-gray-600">{error}</p>
        <button
          onClick={onFindNearestBranch}
          className="mt-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          Find Nearest Branch
        </button>
      </div>
    </div>
  );
};

export default function CheckoutForm() {
    const { branchId } = useParams<{ branchId: string }>();
    const [tables, setTables] = useState<number>(0);
    const [isTooFar, setIsTooFar] = useState(false);
    const { carts, clearCart } = useCart();
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const tableParam = searchParams.get("table");
  
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [locationDenied, setLocationDenied] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    const [instaPayUrl, setInstaPayUrl] = useState<string | null>(null);
    const [showInstapay, setShowInstapay] = useState(false);
    const [selectedProvider, setSelectedProvider] = useState("cash");

    const {reservationToken, closeReservation} = useReservationContext();


    const fetchUserLocation = () => {
        if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
            setUserLocation({
                lat: position.coords.latitude,
                lng: position.coords.longitude
            });
            },
            () => {
            setLocationDenied(true);
            }
        );
        }
    };

    useEffect(() => {
        if (!branchId) {
            console.error("Branch ID is missing in CheckoutForm");
            return;
        }

        const fetchBranchInfo = async () => {
            try {
                const response = await api.get<IBranchInfo>(`/Branch/info/${branchId}`);
                if (!response.data) {
                throw new Error("Branch info not found");
                }
                
                setTables(response.data.totalTables);
                
            } catch (error) {
                console.error("Error fetching branch info:", error);
            }
        };

        const fetchLocationValidation = async () => {
            if (!userLocation) return;
            
            try {
                const res = await api.get(`/Order/check-order-placement-validation/${branchId}?lat=${userLocation.lat}&lng=${userLocation.lng}`);

                if (res.status === 200) {
                setIsTooFar(false);
                setLocationError(null);
                console.log("Location validation successful:", res.data);
                } else {
                console.error("Location validation failed with status:", res.status);
                setLocationError(res.data);
                setIsTooFar(true);
                }

            } catch (error) {
                console.error("Error validating location:", error);
                setIsTooFar(true);
            }
        }

        const fetchInstaPayUrl = async () => {
            if (!branchId) return;
            try {
                const data = await ExternalPaymentService.getIstapayUrl(branchId);
                setInstaPayUrl(data.link);
            }
            catch (error) {
                console.error("Error fetching InstaPay URL:", error);
            }
        }

        fetchBranchInfo();
        fetchUserLocation();
        fetchLocationValidation();
        fetchInstaPayUrl();
    }, [branchId]);

    const handleFindNearestBranch = () => {
        console.log("Finding nearest branch...");
    
        navigate('/branch-locator');
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!branchId) {
            console.error("Branch ID is missing in CheckoutForm");
            return;
        }

        if (!user) {
            console.error("User is not authenticated");
            return;
        }

        const formProps = event.target as typeof event.target & ICheckoutFormProps;

        const orderPlacement = new OrderPlacement({
            branchId,
            customerId: user.id,
            items: carts[branchId].cartItems.map(item => ({
                itemId: item.item.id,
                quantity: item.quantity,
                price: item.item.price,
                customizations: item.customizations
            })),

            paymentMethod: formProps.paymentMethod.value,
            paymentProvider: selectedProvider,
            orderType: tableParam || reservationToken ? OrderType.DineIn : parseInt(formProps.orderType.value),
            latitude: userLocation!.lat,
            longitude: userLocation!.lng,
            tableNumber: tables > 0 && tableParam ? parseInt(tableParam, 10) : undefined,
        });

        console.log(orderPlacement);

        try {
            setAuthToken(token!);
            let response;

            if (reservationToken){
                response = await api.post(`/Order/add-order-to-reservation`, Object.assign({}, orderPlacement), {
                    headers: {
                        "x-share-reservation-token": reservationToken
                    }
                });
            }
            else{
                response = await api.post("/Order", Object.assign({}, orderPlacement));
            }

            if (response.status === 201 || response.status === 200) {
                console.log("Order placed successfully:", response.data);
                const order = response.data as IOrder;
                if (formProps.paymentMethod.value !== "cash" && order.redirectUrl) {
                    window.location.href = order.redirectUrl;
                } else {
                    navigate(`/orders/${order.orderId}`, { replace: true });
                }
            }
        } catch (error) {
            console.error("Error placing order:", error);
            return;
        }

        clearCart(branchId);
    }

    if (locationDenied) {
        return <LocationVerification />;
    }

    if (isTooFar) {
        return (
        <LocationDistanceCheck 
            isTooFar={isTooFar} 
            onFindNearestBranch={handleFindNearestBranch} 
            error={locationError || "We can't deliver to your current location yet."}
        />
        );
    }

    return (

        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Order Type Section */}
            {!tableParam && !reservationToken && (
            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-color-primary" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                    </svg>
                    Order Type
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Take Away */}
                    <label className="relative cursor-pointer">
                        <input 
                            type="radio" 
                            name="orderType" 
                            value={OrderType.TakeAway}
                            id="takeAway"
                            defaultChecked
                            className="sr-only peer"
                        />
                        <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                            <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                            </svg>
                            <div>
                                <div className="font-semibold">Take Away</div>
                                <div className="text-sm opacity-80">Pick up your order</div>
                            </div>
                        </div>
                    </label>

                    {/* Dine In */}
                    {tables > 0 && (
                        <label className="relative cursor-pointer">
                            <input 
                                type="radio" 
                                name="orderType" 
                                value={OrderType.DineIn}
                                id="dineIn"  
                                className="sr-only peer"
                            />
                            <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                                <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
                                </svg>
                                <div>
                                    <div className="font-semibold">Dine In</div>
                                    <div className="text-sm opacity-80">Eat at the restaurant</div>
                                </div>
                            </div>
                        </label>
                    )}

                    {/* Delivery */}
                    {/* <label className="relative cursor-pointer">
                        <input 
                        type="radio" 
                        name="orderType" 
                        value="delivery" 
                        id="delivery" 
                        className="sr-only peer"
                        />
                        <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                        <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                            <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707L16 7.586A1 1 0 0015.414 7H14z" />
                        </svg>
                        <div>
                            <div className="font-semibold">Delivery</div>
                            <div className="text-sm opacity-80">Delivered to you</div>
                        </div>
                        </div>
                    </label> */}
                </div>
            </div>
            )}
            
            {/* Customer Details Section */}
            {/* Close Reservation Button */}
            {reservationToken && closeReservation && (
                <div className="flex flex-col items-center gap-1 px-2">
                    <button
                        type="button"
                        onClick={closeReservation}
                        className="w-full p-4 bg-rose-700 text-white rounded-sm shadow hover:bg-rose-800 transition-all duration-200 font-semibold"
                    >
                        Close Reservation
                        <Icon icon="mdi:close-circle" className="inline-block w-5 h-5 ml-2" />
                    </button>

                    <span className="text-xs text-text-secondary p-2">You're in a reservation that would share your table with orders</span>
                </div>
            )}
            
            {/* <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-color-primary" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    Customer Details
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="customerName" className="block text-sm font-medium text-text-primary mb-2">
                            Full Name *
                        </label>
                        <input 
                            type="text" 
                            id="customerName" 
                            name="customerName" 
                            required
                            className="w-full px-4 py-3 border border-border-light rounded-lg bg-bg-secondary text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-color-primary focus:border-transparent transition-all duration-200"
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div>
                        <label htmlFor="customerPhone" className="block text-sm font-medium text-text-primary mb-2">
                            Phone Number *
                        </label>
                        <input 
                            type="tel" 
                            id="customerPhone" 
                            name="customerPhone" 
                            required
                            className="w-full px-4 py-3 border border-border-light rounded-lg bg-bg-secondary text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-color-primary focus:border-transparent transition-all duration-200"
                            placeholder="Enter your phone number"
                        />
                    </div>
 
                </div>
            </div> */}



            {/* Payment Method Section */}
            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                <h2 className="text-xl font-bold text-text-primary mb-4 flex items-center">
                <svg className="w-5 h-5 mr-2 text-color-primary" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                    <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                </svg>
                Payment Method
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Cash */}
                    <label className="relative cursor-pointer">
                        <input 
                            type="radio" 
                            name="paymentMethod" 
                            value="cash" 
                            id="cash" 
                            checked={selectedProvider === "cash"}
                            onChange={() => { setSelectedProvider("cash"); setShowInstapay(false); }}
                            className="sr-only peer"
                        />
                        <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                            <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2h12v8H4V6z" />
                                <path d="M10 9a1 1 0 100-2 1 1 0 000 2zm0 2a3 3 0 100-6 3 3 0 000 6z" />
                            </svg>
                            <div>
                                <div className="font-semibold">Cash</div>
                                <div className="text-sm opacity-80">Pay with cash</div>
                            </div>
                        </div>
                    </label>
                    
                    {/* Instapay */}
                    {instaPayUrl && (
                        <label className="relative cursor-pointer">
                            <input 
                                type="radio" 
                                name="paymentMethod" 
                                value="cash" 
                                id="instapay"
                                checked={selectedProvider === "instapay"}
                                onChange={() => { setSelectedProvider("instapay"); setShowInstapay(true); }}
                                className="sr-only peer"
                            />
                            <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                                <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="2" fill="none" />
                                    <text x="50%" y="55%" textAnchor="middle" fill="currentColor" fontSize="8">IP</text>
                                </svg>
                                <div>
                                    <div className="font-semibold">InstaPay</div>
                                    <div className="text-sm opacity-80">Pay with InstaPay</div>
                                </div>
                            </div>
                        </label>
                    )}

                    {/* Card */}
                    {/* <label className="relative cursor-pointer">
                        <input 
                            type="radio" 
                            name="paymentMethod" 
                            value="card" 
                            id="card"
                            checked={selectedPayment === "card"}
                            onChange={() => { setSelectedPayment("card"); setShowInstapay(false); }}
                            className="sr-only peer"
                        />
                        <div className="flex items-center p-4 border-2 border-border-light rounded-lg bg-bg-secondary peer-checked:border-color-primary peer-checked:bg-primary peer-checked:text-text-white transition-all duration-200 hover:border-border-medium">
                            <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                                <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <div className="font-semibold">Card</div>
                                <div className="text-sm opacity-80">Pay with credit/debit card</div>
                            </div>
                        </div>
                    </label> */}
                    
                </div>
            </div>

            {/* Instapay Bottom Sheet */}
            {instaPayUrl && showInstapay && (
                <div className="fixed inset-x-0 -bottom-6 z-50 bg-bg-card border-t border-border-light shadow-lg rounded-t-2xl p-6 animate-slide-up">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg font-bold text-color-primary">InstaPay</span>
                        <button onClick={() => setShowInstapay(false)} className="text-text-secondary hover:text-color-primary text-2xl font-bold">&times;</button>
                    </div>    
                    <InstapayProfile instaPayUrl={instaPayUrl} />
                </div>
            )}

            {/* Submit Button */}
            <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                <button 
                type="submit"
                className="w-full bg-primary text-text-white py-4 rounded-lg font-semibold text-lg hover:bg-color-primary-light transition-all duration-200 shadow-lg flex items-center justify-center"
                >
                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Place Order
                </button>
            </div>
        </form>
    );
}
