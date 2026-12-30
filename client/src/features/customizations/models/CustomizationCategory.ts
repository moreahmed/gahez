import CustomizationInputType from "./CustomizationInputType";
import ISingleSelectMetadata from "./SingleSelectMetadata";

export default interface ICustomizationCategory {
    id: string;
    name: string;
    description: string;
    inputType: CustomizationInputType;
    metadata: ISingleSelectMetadata | null;
}

