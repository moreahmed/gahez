import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CheckoutForm from "../features/order/CheckoutForm";
// import Map from "../components/Map";
import IBranch from "../features/branch/IBranch";
import api from "../utils/api";

export default function Checkout() {

    const { branchId } = useParams<{ branchId: string }>();
    const [branch, setBranch] = useState<IBranch | null>(null);

    const fetchBranchDetails = async (branchId: string) => {
        try {
            const response = await api.get(`/Branch/get-by-id/${branchId}`);
            if (response.status === 200) {
                setBranch(response.data);
            }
        } catch (error) {
            console.error("Error fetching branch details:", error);
        }
    };

    useEffect(()=>{
        if (branchId) {
            fetchBranchDetails(branchId);
        }
    }, [branchId]);

    if (!branch) {
        return (
            <div className="min-h-screen bg-bg-secondary flex items-center justify-center p-6">
                <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-4 text-error" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <h2 className="text-xl font-bold text-text-primary mb-2">Error</h2>
                    <p className="text-text-secondary">No branch provided.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-secondary p-4 md:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-6 md:mb-8">
                    <div className="flex items-center space-x-3 mb-2">
                        
                        <h1 className="text-2xl md:text-3xl font-bold text-color-primary font-heading">
                            Checkout
                        </h1>
                    </div>
                    <p className="text-text-secondary text-sm md:text-base">
                        Complete your order details below
                    </p>
                </div>

                <div className="space-y-6">
                    {/* Map Section */}
                    {/* <div className="bg-bg-card rounded-xl border border-border-light shadow-shadow-md p-6">
                        <h2 className="text-xl font-bold text-text-primary mb-4">Branch Location</h2>
                        <Map branchLocation={{
                            lat: branch.latitude,
                            lng: branch.longitude,
                            title: branch.restaurantName
                        }}/>
                    </div> */}

                    {/* Checkout Form */}
                    <CheckoutForm/>
                </div>
            </div>
        </div>
    )

}