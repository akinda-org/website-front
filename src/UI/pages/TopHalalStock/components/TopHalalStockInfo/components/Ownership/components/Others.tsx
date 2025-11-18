import React from "react";
import type { SecFilingItem } from "../../../../../../../../api/services/financial-integration.type";
import { FilingsTable } from "./FilingsTable";

interface OthersProps {
  data: SecFilingItem[];
  currentPrice: number;
  loading?: boolean;
}

export const Others: React.FC<OthersProps> = ({
  data,
  currentPrice,
  loading = false,
}) => {
  return (
    <FilingsTable
      data={data}
      currentPrice={currentPrice}
      loading={loading}
      title="Others"
    />
  );
};
