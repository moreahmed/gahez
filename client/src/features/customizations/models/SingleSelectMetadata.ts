export default interface ISingleSelectMetadata {
    choices : SingleSelectOption[];
}

interface SingleSelectOption {
    value: string;
    isDefault: boolean;
    description?: string;
    icon?: string;
    deltaPrice?: number;
}