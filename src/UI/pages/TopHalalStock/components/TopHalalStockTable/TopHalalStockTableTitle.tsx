import { Flex } from "antd";
import { useTranslation } from "react-i18next";
import CustomSelect from "../../../../components/CustomSelect/CustomSelect";
import {
  TOP_HALAL_SECTOR_FILTER_ORDER,
  translateTopHalalSectorName,
} from "./sectorLabel";

interface TopHalalStockTableTitleProps {
  selectedSector?: string;
  onSectorChange?: (sector: string | undefined) => void;
  onAddClick?: () => void;
}

export const TopHalalStockTableTitle: React.FC<
  TopHalalStockTableTitleProps
> = ({ selectedSector, onSectorChange }) => {
  const { t } = useTranslation();

  const handleSectorChange = (value: string | undefined) => {
    if (onSectorChange) {
      onSectorChange(value === "all" || !value ? undefined : value);
    }
  };

  const sectorOptions = TOP_HALAL_SECTOR_FILTER_ORDER.map((sector) => ({
    value: sector,
    label:
      sector === "all"
        ? t("pages.topHalal.allSectors")
        : translateTopHalalSectorName(sector, t),
  }));

  return (
    <Flex justify="space-between" style={{ marginBottom: 24 }} gap={24}>
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            color: "var(--app-text-heading)",
            marginBottom: 4,
          }}
        >
          {t("pages.topHalal.title")}
        </div>
        <div
          style={{
            fontSize: 16,
            color: "var(--app-text-muted)",
          }}
        >
          {t("pages.topHalal.subtitle")}
        </div>
      </div>
      <div style={{ minWidth: 220 }}>
        <CustomSelect
          placeholder={t("pages.topHalal.allSectors")}
          value={selectedSector || "all"}
          onChange={handleSectorChange}
          options={sectorOptions}
        />
      </div>
    </Flex>
  );
};
