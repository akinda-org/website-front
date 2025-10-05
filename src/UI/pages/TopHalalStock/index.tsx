import { useAuth } from "../../../api/auth/AuthProvider";
import { TopHalalStockInfo } from "./components/TopHalalStockInfo/TopHalalStockInfo";
import TopHalalStockTable from "./components/TopHalalStockTable/TopHalalStockTable";

export default function TopHalalStock() {
  const { user } = useAuth();

  if (user) return <TopHalalStockTable />;

  return <TopHalalStockInfo />;
}
