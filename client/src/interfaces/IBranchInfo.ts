export default interface IBranchInfo {
    branchId: string;
    branchAddress: string;
    branchPhoneNumber: string;
    restaurantId: string;
    isOpen: boolean;
    startWorkingHour: string;   // Format: "HH:mm:ss"
    endWorkingHour: string;     // Format: "HH:mm:ss"
    workingDays: boolean[];     // Array of booleans for each day of the week (0 = Sunday, 6 = Saturday)
    restaurantName: string;
    minWaitingTime: number;
    maxWaitingTime: number;
    freeTables: number;
    totalTables: number;
    ordersInQueue: number;
}