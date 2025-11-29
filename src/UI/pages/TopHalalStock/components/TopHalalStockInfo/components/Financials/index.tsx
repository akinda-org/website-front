import { useParams } from "react-router-dom";
import { FinancialsTable } from "./components/FinancialsTable";
import { useAuth } from "../../../../../../../api/auth/hooks";
import { LockDisplay } from "../../../../../../components/LockDisplay/LockDisplay";

export default function Financials() {
  const { user } = useAuth();
  const { symbol } = useParams();

  if (!user) {
    return <LockDisplay />;
  }

  return <FinancialsTable symbol={symbol || ""} />;
}
