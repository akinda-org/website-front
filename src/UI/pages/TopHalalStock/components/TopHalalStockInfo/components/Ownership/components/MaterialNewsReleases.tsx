import React from "react";
import type { SecFilingItem } from "../../../../../../../../api/services/financial-integration.type";
import { FilingsTable } from "./FilingsTable";

interface MaterialNewsReleasesProps {
  data: SecFilingItem[];
  currentPrice: number;
  loading?: boolean;
}

export const MaterialNewsReleases: React.FC<MaterialNewsReleasesProps> = ({
  data,
  currentPrice,
  loading = false,
}) => {
  return (
    <FilingsTable
      data={data}
      currentPrice={currentPrice}
      loading={loading}
      title="Material News Releases"
    />
  );
};
