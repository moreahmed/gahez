import { useEffect, useState } from "react";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import { Icon } from "@iconify/react";

interface MapProps {
    height?: string;
    center?: {
        lat: number;
        lng: number;
    };
    zoom?: number;
    className?: string;
    branchLocation: {
        lat: number;
        lng: number;
        iconUrl?: string;
        title?: string;
    };
}

const USER_MARKER_SVG = encodeURIComponent(`
<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="20" cy="20" r="10" fill="#2563eb" fill-opacity="0.3">
    <animate attributeName="r" from="10" to="18" dur="1.2s" repeatCount="indefinite" />
    <animate attributeName="opacity" from="0.5" to="0" dur="1.2s" repeatCount="indefinite" />
  </circle>
  <circle cx="20" cy="20" r="7" fill="#2563eb" />
  <circle cx="20" cy="20" r="4" fill="#fff" fill-opacity="0.8"/>
</svg>
`);

export default function Map({ 
    height = "500px", 
    center, 
    zoom = 15,
    className = "",
    branchLocation
}: MapProps) {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    });

    // User location state
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                () => setUserLocation(null)
            );
        }
    }, []);

    const mapStyles = [
        { featureType: "all", elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
        { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#6b7280" }] },
        { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
        { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5e7eb" }] }
    ];

    // Center map between user and branch if both exist, else fallback to branch
    const mapCenter =
        center ||
        (userLocation && branchLocation
            ? {
                  lat: (userLocation.lat + branchLocation.lat) / 2,
                  lng: (userLocation.lng + branchLocation.lng) / 2,
              }
            : branchLocation);

    if (loadError) {
        return (
            <div className={`bg-bg-card rounded-xl border border-border-light shadow-shadow-md flex items-center justify-center ${className}`} style={{ height }}>
                <div className="text-center p-6">
                    <Icon icon="mdi:map-marker-off" className="w-16 h-16 text-text-muted mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-text-primary mb-2">Map Failed to Load</h3>
                    <p className="text-text-secondary text-sm">Unable to load the map. Please check your connection.</p>
                </div>
            </div>
        );
    }

    if (!isLoaded) {
        return (
            <div className={`bg-bg-card rounded-xl border border-border-light shadow-shadow-md flex items-center justify-center ${className}`} style={{ height }}>
                <div className="text-center p-6">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <div className="flex items-center justify-center space-x-2">
                        <Icon icon="mdi:map-marker" className="w-5 h-5 text-primary animate-bounce" />
                        <span className="text-text-secondary font-medium">Loading Map...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={`bg-bg-card rounded-xl border border-border-light shadow-shadow-md overflow-hidden ${className}`}>
            {/* Map Header */}
            <div className="bg-gradient-to-r from-primary to-primary-light p-4">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                        <Icon icon="mdi:map-marker" className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                        <h3 className="text-white font-semibold">Location Map</h3>
                        <p className="text-white text-opacity-80 text-sm">Find your way</p>
                    </div>
                </div>
            </div>

            {/* Map Container */}
            <div className="relative">
                <GoogleMap
                    center={mapCenter}
                    zoom={zoom}
                    mapContainerStyle={{ 
                        width: "100%", 
                        height: height === "500px" ? "400px" : height 
                    }}
                    options={{
                        styles: mapStyles,
                        disableDefaultUI: true,
                        gestureHandling: "greedy",
                        backgroundColor: "#f5f5f5"
                    }}
                >
                    {/* Branch marker */}
                    <Marker
                        position={{ lat: branchLocation.lat, lng: branchLocation.lng }}
                        title={branchLocation.title || "Branch Location"}
                        icon={
                            branchLocation.iconUrl
                                ? {
                                    url: branchLocation.iconUrl,
                                    scaledSize: new window.google.maps.Size(40, 40),
                                    anchor: new window.google.maps.Point(20, 40)
                                }
                                : undefined
                        }
                    />

                    {/* User location animated marker */}
                    {userLocation && (
                        <Marker
                            position={userLocation}
                            title="Your Location"
                            icon={{
                                url: `data:image/svg+xml;utf8,${USER_MARKER_SVG}`,
                                scaledSize: new window.google.maps.Size(40, 40),
                                anchor: new window.google.maps.Point(20, 20)
                            }}
                        />
                    )}
                </GoogleMap>

                {/* Legend */}
                <div className="absolute bottom-4 left-4 bg-bg-card bg-opacity-95 backdrop-blur-sm border border-border-light rounded-lg shadow-shadow-sm p-3">
                    <div className="flex items-center space-x-2 text-sm">
                        <Icon icon="mdi:map-marker" className="w-4 h-4 text-primary" />
                        <span className="text-text-secondary">Branch Location</span>
                        <span className="inline-block w-3 h-3 rounded-full bg-blue-600 ml-4 mr-1"></span>
                        <span className="text-text-secondary">Your Location</span>
                    </div>
                </div>
            </div>

            {/* Map Footer */}
            <div className="bg-bg-secondary p-3 border-t border-border-light">
                <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2 text-text-muted">
                        <Icon icon="mdi:information-outline" className="w-4 h-4" />
                        <span>Click and drag to explore</span>
                    </div>
                    <div className="flex items-center space-x-2 text-text-muted">
                        <Icon icon="mdi:google-maps" className="w-4 h-4" />
                        <span>Powered by Google Maps</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
