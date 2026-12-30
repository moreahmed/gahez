import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import api from "../../utils/api";
import IMenuItem from "../../interfaces/IMenuItem";
import FileService from "../../services/fileService";

export default function RestaurantMenu() {

    const {branchId} = useParams<{branchId: string}>();
    const [menuItems, setMenuItems] = useState<IMenuItem[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchParams] = useSearchParams();
    const tableParam = searchParams.get("table");

    useEffect(() => {
        const fetchMenuItems = async () => {
            try {
                const response = await api.get<IMenuItem[]>(`/Item/branch/${branchId}`);

                // Extract image URLs for each menu item

                const updatedMenuItems = await Promise.all(
                    response.data.map(async (item) => {
                        const image = await FileService.getPresignedUrl(item.imageUrl);
                        return { ...item, image };
                    })
                );

                setMenuItems(updatedMenuItems);

                // Extract unique categories from the menu items

                const uniqueCategories = Array.from(new Set(response.data.map(item => item.category)));
                setCategories(uniqueCategories);
            } catch (error) {
                console.error("Error fetching menu items:", error);
            }
        };

        fetchMenuItems();
    }, [branchId]);

    return (
        <div className="p-6 shadow-shadow-md">
            {/* Menu Header */}
            <div className="mb-6 text-center">
                <h2 className="text-2xl font-bold mb-2 text-color-primary font-heading">
                    Restaurant Menu
                </h2>
                <p className="text-text-secondary">
                    Browse our delicious selection
                </p>
            </div>

            {/* Category Filter Slider */}
            <div className="mb-8">
                <div className="relative">
                    <div className="flex overflow-x-auto scrollbar-hide space-x-3 pb-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                        {/* All Items Button */}
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`flex-shrink-0 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                                selectedCategory === null 
                                    ? 'bg-color-primary text-primary transform scale-105' 
                                    : 'bg-bg-secondary text-text-secondary border border-border-light hover:bg-bg-primary hover:border-border-medium'
                            }`}
                        >
                            🍽️ All Items
                        </button>
                        
                        {/* Category Buttons */}
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`flex-shrink-0 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                                    selectedCategory === category 
                                        ? 'bg-color-primary text-primary shadow-lg transform scale-105' 
                                        : 'bg-bg-secondary text-text-secondary border border-border-light hover:bg-bg-primary hover:border-border-medium'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                    
                    {/* Scroll Indicators */}
                    <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-bg-card to-transparent pointer-events-none"></div>
                </div>
                
                {/* Selected Category Indicator */}
                {selectedCategory && (
                    <div className="mt-4 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-color-primary-light text-text-white">
                            Showing: {selectedCategory}
                        </span>
                    </div>
                )}
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.filter(item => item.category === selectedCategory || selectedCategory === null).map(item => {
                    const isUnavailable = item.isAvailable === false;
                    return (
                        <div
                            key={item.id}
                            className={`relative border rounded-lg overflow-hidden transition duration-200 bg-bg-primary border-border-light ${isUnavailable ? 'opacity-60 pointer-events-none' : 'hover:shadow-shadow-lg'}`}
                        >
                            <Link
                                to={`/item/${item.id}${tableParam ? `?table=${tableParam}` : ''}`}
                                tabIndex={isUnavailable ? -1 : 0}
                                className="block focus:outline-none"
                            >
                                {/* Item Image */}
                                <div className="aspect-w-16 aspect-h-12 overflow-hidden">
                                    <img 
                                        src={item.image} 
                                        alt={item.name}
                                        className="w-full h-48 object-cover"
                                    />
                                    {isUnavailable && (
                                        <span className="absolute top-2 left-2 bg-red-100 text-red-600 px-3 py-1 rounded-full font-semibold text-xs z-10">Out of Stock</span>
                                    )}
                                </div>

                                {/* Item Details */}
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-lg font-semibold text-text-primary">
                                            {item.name}
                                        </h3>
                                        <span className="text-xl font-bold text-color-primary">
                                            {item.price} L.E.
                                        </span>
                                    </div>

                                    {/* Preparation Time */}
                                    <div className="flex items-center space-x-2 mt-3">
                                        <svg className="w-4 h-4 text-text-muted" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm text-text-muted">
                                            {item.preparationTime} mins prep time
                                        </span>
                                    </div>

                                    {/* Category Badge */}
                                    <div className="mt-3">
                                        <span className="inline-block px-3 py-1 text-xs font-medium rounded-full bg-color-accent text-text-white">
                                            {item.category}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {menuItems.filter(item => item.category === selectedCategory || selectedCategory === null).length === 0 && (
                <div className="text-center py-12">
                    <svg className="w-12 h-12 mx-auto mb-4 text-text-muted" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
                    </svg>
                    <p className="text-text-muted">
                        {selectedCategory ? `No items found in ${selectedCategory} category` : 'Loading menu items...'}
                    </p>
                </div>
            )}
        </div>
    );
}