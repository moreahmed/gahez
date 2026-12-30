import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import IBranchInfo from "../../interfaces/IBranchInfo";
import api from "../../utils/api";
import IRestaurantProfile from "../../interfaces/IRestaurantProfile";
import FileService from "../../services/fileService";
import { Icon } from "@iconify/react";

const getCurrentDayIndex = (): number => {
    return new Date().getDay();
};

const timeToMinutes = (timeString: string): number => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
};

const getNextOpeningTime = (branchInfo: IBranchInfo): string | null => {
    const currentDay = getCurrentDayIndex();
    const currentTime = new Date();
    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    
    if (branchInfo.workingDays[currentDay]) {
        const startMinutes = timeToMinutes(branchInfo.startWorkingHour);
        
        if (currentMinutes < startMinutes) {
            const openTime = new Date();
            openTime.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
            return openTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
    }
    
    for (let i = 1; i <= 7; i++) {
        const nextDayIndex = (currentDay + i) % 7;
        if (branchInfo.workingDays[nextDayIndex]) {
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const startMinutes = timeToMinutes(branchInfo.startWorkingHour);
            const openTime = new Date();
            openTime.setDate(openTime.getDate() + i);
            openTime.setHours(Math.floor(startMinutes / 60), startMinutes % 60, 0, 0);
            
            if (i === 1) {
                return `Tomorrow at ${openTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            } else {
                return `${dayNames[nextDayIndex]} at ${openTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
            }
        }
    }
    
    return null;
};

const isCurrentlyOpen = (branchInfo: IBranchInfo): boolean => {
    if (!branchInfo.isOpen) return false;
    
    const currentDay = getCurrentDayIndex();
    const currentTime = new Date();
    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    
    // Check if today is a working day
    if (!branchInfo.workingDays[currentDay]) return false;
    
    const startMinutes = timeToMinutes(branchInfo.startWorkingHour);
    const endMinutes = timeToMinutes(branchInfo.endWorkingHour);
    
    // Handle case where restaurant closes after midnight
    if (endMinutes < startMinutes) {
        return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
    }
    
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
};

export default function BranchStatus() {

    const {branchId} = useParams<{branchId: string}>();
    const [branchInfo, setBranchInfo] = useState<IBranchInfo | null>(null);
    const [restaurantProfile, setRestaurantProfile] = useState<IRestaurantProfile | null>(null);

    useEffect(()=> {

        const fetchBranchInfo = async () => {
            try {
                console.log("Fetching branch info...");
                const response = await api.get<IBranchInfo>(`/Branch/info/${branchId}`);
                if (!response.data) {
                    throw new Error("Branch info not found");
                }
                setBranchInfo(response.data);
            } catch (error) {
                console.error("Error fetching branch info:", error);
            }
        }

        fetchBranchInfo();
    }, [branchId]);

    useEffect(() => {
        const fetchRestaurantProfile = async () => {
            try {
                if (!branchInfo) return;
                const response = await api.get(`/Restaurant/profile/${branchInfo?.restaurantId}`);
                if (!response.data) {
                    throw new Error("Restaurant profile not found");
                }

                // Extract logo and cover image presigned URLs
                const logo = await FileService.getPresignedUrl(response.data.logoUrl);
                const coverImage = await FileService.getPresignedUrl(response.data.coverImageUrl);

                setRestaurantProfile({ ...response.data, logo, coverImage });

            } catch (error) {
                console.error("Error fetching restaurant profile:", error);
            }
        }

        fetchRestaurantProfile();
    }, [branchInfo]);

    return (
        <div className="">

            {branchInfo && restaurantProfile ? (
                <div className="space-y-6">
                    {/* Facebook-style profile header */}
                    <div className="relative mb-6">
                        {/* Cover Image */}
                        {restaurantProfile.coverImage && (
                            <div className="relative">
                                <img
                                    src={restaurantProfile.coverImage}
                                    alt="Restaurant Cover"
                                    className="w-full h-48 md:h-64 object-cover rounded-t-xl"
                                />
                                {/* Gradient overlay for better text visibility */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent rounded-t-xl"></div>
                            </div>
                        )}
                        
                        {/* Profile section with overlapping logo */}
                        <div className={`relative ${restaurantProfile.coverImage ? '-mt-16' : ''} px-6 pb-4`}>
                            <div className="flex flex-col md:flex-row md:items-end md:space-x-6">
                                {/* Logo */}
                                {restaurantProfile.logo && (
                                    <div className="relative mb-4 md:mb-0">
                                        <img 
                                            src={restaurantProfile.logo}
                                            alt="Restaurant Logo"
                                            className="w-32 h-32 rounded-full border-4 border-bg-card shadow-lg object-cover mx-auto md:mx-0"
                                        />
                                    </div>
                                )}
                                
                                {/* Restaurant info */}
                                <div className="flex-1 text-center md:text-left md:pb-4">
                                    <h2 className="text-3xl md:text-4xl font-bold mb-2 text-color-primary font-heading">
                                        {branchInfo.restaurantName}
                                    </h2>
                                    {restaurantProfile.description && (
                                        <p className="text-lg text-text-secondary max-w-2xl">
                                            {restaurantProfile.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Restaurant Header */}
                    <div className="text-center pb-6 border-b border-border-light">
                        <div className="flex items-center justify-center space-x-2">
                            <svg className="w-4 h-4 text-text-muted" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                            </svg>
                            <p className="text-text-secondary">{branchInfo.branchAddress}</p>
                        </div>
                        <div className="flex items-center justify-center space-x-2 mt-2">
                            <svg className="w-4 h-4 text-text-muted" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                            </svg>
                            <p className="text-text-secondary">{branchInfo.branchPhoneNumber}</p>
                        </div>

                        {/* Open Status */}
                        <div className="mt-4 flex items-center justify-center">
                            {isCurrentlyOpen(branchInfo) ? (
                                <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-full">
                                    <Icon icon="mdi:clock-check" className="w-5 h-5" />
                                    <span className="font-medium">Open Now</span>
                                    <span className="text-sm opacity-80">
                                        • Closes at {branchInfo.endWorkingHour.slice(0, 5)}
                                    </span>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center space-y-1">
                                    <div className="flex items-center space-x-2 bg-red-100 text-red-800 px-4 py-2 rounded-full">
                                        <Icon icon="mdi:clock-outline" className="w-5 h-5" />
                                        <span className="font-medium">Closed</span>
                                    </div>
                                    {getNextOpeningTime(branchInfo) && (
                                        <p className="text-sm text-text-secondary">
                                            Opens {getNextOpeningTime(branchInfo)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {/* Waiting Time */}
                        {/* <div className="p-4 rounded-lg text-center bg-bg-secondary">
                            <div className="flex items-center justify-center mb-2">
                                <svg className="w-6 h-6 text-color-accent" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-text-secondary">Wait Time</p>
                            <p className="text-lg font-bold text-text-primary">
                                {branchInfo.minWaitingTime}-{branchInfo.maxWaitingTime} mins
                            </p>
                        </div> */}

                        {/* Free Tables */}
                        <div className="p-4 rounded-lg text-center bg-bg-secondary">
                            <div className="flex items-center justify-center mb-2">
                                <svg className="w-6 h-6 text-success" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-text-secondary">Available</p>
                            <p className="text-lg font-bold text-success">
                                {branchInfo.freeTables} Tables
                            </p>
                        </div>

                        {/* Total Tables */}
                        <div className="p-4 rounded-lg text-center bg-bg-secondary">
                            <div className="flex items-center justify-center mb-2">
                                <svg className="w-6 h-6 text-info" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-text-secondary">Total</p>
                            <p className="text-lg font-bold text-text-primary">
                                {branchInfo.totalTables} Tables
                            </p>
                        </div>

                        {/* Queue */}
                        <div className="p-4 rounded-lg text-center bg-bg-secondary">
                            <div className="flex items-center justify-center mb-2">
                                <svg className="w-6 h-6 text-warning" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="text-sm font-medium text-text-secondary">In Queue</p>
                            <p className="text-lg font-bold text-warning">
                                {branchInfo.ordersInQueue} Orders
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 mx-auto mb-4 border-2 border-color-primary border-t-transparent"></div>
                        <p className="text-text-secondary">Loading restaurant information...</p>
                    </div>
                </div>
            )}
        </div>
    )

}