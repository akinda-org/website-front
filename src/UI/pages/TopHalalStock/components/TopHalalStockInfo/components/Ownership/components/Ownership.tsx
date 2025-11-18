import React from "react";
import { FilingsTable } from "./FilingsTable";
import type { SecFilingItem } from "../../../../../../../../api/services/financial-integration.type";

interface OwnershipProps {
  data: SecFilingItem[];
  currentPrice: number;
  loading?: boolean;
}

export const Ownership: React.FC<OwnershipProps> = ({
  data,
  currentPrice,
  loading = false,
}) => {
  return (
    <FilingsTable
      data={data}
      currentPrice={currentPrice}
      loading={loading}
      title="Ownership"
    />
  );
};
