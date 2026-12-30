import { useEffect, useState } from "react";
import CustomizationService from "./CustomizationService";
import ICustomizationCategory from "./models/CustomizationCategory";
import CustomizationInputType from "./models/CustomizationInputType";

export default function ItemCustomizations({ itemId, handleOnChange }:
     { itemId: string, handleOnChange: (customizations: any) => void }) {

    const [customizations, setCustomizations] = useState<ICustomizationCategory[]>([]);
    const [selectedCustomizations, setSelectedCustomizations] = useState<any>({});

    useEffect(() => {
        handleOnChange(selectedCustomizations);
    }, [selectedCustomizations]);

    useEffect(()=> {

        CustomizationService.getItemCustomizations(itemId).then(customizations => {
            setCustomizations(customizations);

            for (const category of customizations) {
                if (category.inputType === CustomizationInputType.SINGLE_SELECT) {
                    setSelectedCustomizations((prev: any) => ({
                        ...prev,
                        [category.name]: category.metadata?.choices[0].value
                    }));
                }
            }
        });

    }, [itemId]);

    function handleSelectionChange(categoryId: string, choiceValue: string) {
        setSelectedCustomizations((prev: any) => ({
            ...prev,
            [categoryId]: choiceValue
        }));
    }

    return (
        <div className="space-y-6 mt-6">
            {customizations.map(category => (
                <div
                    key={category.id}
                    className="bg-white rounded-lg shadow p-4 border border-border-light"
                >
                    <h3 className="text-lg font-semibold text-color-primary mb-1 font-heading">{category.name}</h3>
                    {category.description && (
                        <p className="text-sm text-text-secondary mb-3">{category.description}</p>
                    )}

                    {category.inputType === CustomizationInputType.SINGLE_SELECT && (
                        <div className="flex flex-wrap gap-2">
                            {category.metadata?.choices?.map((choice, index) => {
                                const inputId = category.id + "_" + index;
                                return (
                                    <div key={index} className="relative">
                                        <input
                                            id={inputId}
                                            type="radio"
                                            name={category.id}
                                            value={choice.value}
                                            defaultChecked={index === 0}
                                            onChange={() => handleSelectionChange(category.name, choice.value)}
                                            className="peer hidden"
                                        />
                                        <label
                                            htmlFor={inputId}
                                            className="block px-4 py-2 rounded-full border border-primary text-primary font-medium cursor-pointer transition-all duration-150
                                                bg-white peer-checked:bg-primary peer-checked:text-white peer-checked:shadow-md
                                                hover:bg-primary/10 hover:border-primary hover:text-primary"
                                        >
                                            <span>{choice.value}</span>
                                            {choice.deltaPrice !== undefined && choice.deltaPrice !== 0 && (
                                                <span className="ml-2 text-xs opacity-80">{choice.deltaPrice > 0 ? `(+${choice.deltaPrice} L.E)` : `(${choice.deltaPrice} L.E)`}</span>
                                            )}
                                            {choice.description && (
                                                <span className="ml-2 text-xs text-text-muted">{choice.description}</span>
                                            )}
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}