import TopHalalStockTable from "./components/TopHalalStockTable/TopHalalStockTable";
import { PageSEO } from "../../../components/SEO";

export default function TopHalalStock() {
  return (
    <>
      <PageSEO page="topHalalStocks" />
      <TopHalalStockTable />
    </>
  );
}
