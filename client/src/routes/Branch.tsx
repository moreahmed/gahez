import { useParams } from "react-router-dom";
import BranchStatus from "../features/restaurant/BranchStatus";
import RestaurantMenu from "../features/restaurant/RestaurantMenu";
import { useEffect } from "react";
import { useBranch } from "../features/restaurant/BranchContext";
import BranchCartOverlay from "../features/cart/BranchCartOverlay";
import HomeNavigationButton from "../components/HomeNavigationButton";

export default function BranchPage() {
  
  const { branchId } = useParams<{ branchId: string }>();
  const { setSelectedBranchId } = useBranch();

  if (!branchId) {
    return <div>Error: Branch ID is missing.</div>;
  }

  useEffect(() => {
    setSelectedBranchId(branchId);
  }, [branchId]);

  return (
    <div className="min-h-screen bg-bg-secondary p-3">
      <div className="max-w-6xl mx-auto space-y-8">

        <HomeNavigationButton pos={{ x: 20, y: 20 }} />

        {/* Branch Status Section */}
        <div>
          <BranchStatus />
        </div>

        {/* Restaurant Menu Section */}
        <div>
          <RestaurantMenu />
        </div>

        <BranchCartOverlay/>
      </div>
    </div>
  );
}