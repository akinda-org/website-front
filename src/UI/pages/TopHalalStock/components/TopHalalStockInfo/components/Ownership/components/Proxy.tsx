import React from "react";
import type { SecFilingItem } from "../../../../../../../../api/services/financial-integration.type";
import { FilingsTable } from "./FilingsTable";

interface ProxyProps {
  data: SecFilingItem[];
  currentPrice: number;
  loading?: boolean;
}

export const Proxy: React.FC<ProxyProps> = ({
  data,
  currentPrice,
  loading = false,
}) => {
  return (
    <FilingsTable
      data={data}
      currentPrice={currentPrice}
      loading={loading}
      title="Proxy"
    />
  );
};
