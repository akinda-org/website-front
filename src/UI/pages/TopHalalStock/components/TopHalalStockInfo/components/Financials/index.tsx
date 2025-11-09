import { useParams } from "react-router-dom";
import { FinancialsTable } from "./components/FinancialsTable";

export default function Financials() {
  const { symbol } = useParams();

  return <FinancialsTable symbol={symbol || ""} />;
}
