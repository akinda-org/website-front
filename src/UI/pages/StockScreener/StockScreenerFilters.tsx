import { Checkbox } from "antd";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type {
  ScreenerFilterOptions,
  ScreenerFilterTab,
} from "../../../api/services/stock-screener.type";
import type { AppliedFiltersCountByTab } from "./screenerFilterUtils";
import { withAnyOption } from "../../../api/services/stock-screener.normalize";
import { TOP_HALAL_SECTOR_FILTER_ORDER } from "../TopHalalStock/components/TopHalalStockTable/sectorLabel";
import { translateTopHalalSectorName } from "../TopHalalStock/components/TopHalalStockTable/sectorLabel";
import { Select } from "antd";
import { Button } from "../../components/CustomAntdComponents/Button";
import {
  DESCRIPTIVE_FILTER_FIELDS,
  EMPTY_FILTERS,
  FILTER_FIELDS_BY_TAB,
  RANKING_FILTER_FIELDS,
  type ScreenerFilterFieldKey,
  type ScreenerFilterValues,
} from "./screenerFilterFields";
import { getScreenerFilterOptionsForField } from "./screenerFilterOptionPresets";
import styles from "./stockScreener.module.css";

export type { ScreenerFilterValues } from "./screenerFilterFields";
export { EMPTY_FILTERS };

type StockScreenerFiltersProps = {
  filterTab: ScreenerFilterTab;
  onFilterTabChange: (tab: ScreenerFilterTab) => void;
  values: ScreenerFilterValues;
  onChange: (values: ScreenerFilterValues) => void;
  onApply: () => void;
  onClear: () => void;
  onShare: () => void;
  filterOptions?: ScreenerFilterOptions;
  appliedCountByTab: AppliedFiltersCountByTab;
  isApplying?: boolean;
};

export function StockScreenerFilters({
  filterTab,
  onFilterTabChange,
  values,
  onChange,
  onApply,
  onClear,
  onShare,
  filterOptions,
  appliedCountByTab,
  isApplying,
}: StockScreenerFiltersProps) {
  const { t } = useTranslation();
  const p = "pages.stockScreener.filters.";

  const anyLabel = t(`${p}any`);

  const sectorOptions = useMemo(() => {
    const fromApi = filterOptions?.sector;
    if (fromApi?.length) {
      return withAnyOption(fromApi, anyLabel);
    }
    return TOP_HALAL_SECTOR_FILTER_ORDER.filter((s) => s !== "all").map(
      (sector) => ({
        value: sector,
        label: translateTopHalalSectorName(sector, t),
      }),
    );
  }, [anyLabel, filterOptions?.sector, t]);

  const industryOptions = useMemo(() => {
    const fromApi = filterOptions?.industry;
    if (!fromApi?.length) return null;
    return withAnyOption(fromApi, anyLabel);
  }, [anyLabel, filterOptions?.industry]);

  const getOptionsForField = (field: ScreenerFilterFieldKey) => {
    if (field === "sector") return sectorOptions;
    if (field === "industry" && industryOptions) return industryOptions;

    const preset = getScreenerFilterOptionsForField(field, t, anyLabel);
    if (preset) return preset;

    return [{ value: "", label: anyLabel }];
  };

  const updateField = (field: ScreenerFilterFieldKey, value: string) => {
    onChange({ ...values, [field]: value });
  };

  const filterTabs: { key: ScreenerFilterTab; label: string }[] = [
    { key: "descriptive", label: t(`${p}tabs.descriptive`) },
    { key: "fundamental", label: t(`${p}tabs.fundamental`) },
    { key: "technical", label: t(`${p}tabs.technical`) },
    { key: "all", label: t(`${p}tabs.all`) },
  ];

  const showDescriptiveBlock = filterTab === "descriptive";
  const showRankingBlock = filterTab === "descriptive";
  const showSingleGrid =
    filterTab === "fundamental" ||
    filterTab === "technical" ||
    filterTab === "all";

  const singleGridFields = FILTER_FIELDS_BY_TAB[filterTab];

  const renderField = (field: ScreenerFilterFieldKey) => (
    <div key={field} className={styles.filterRow}>
      <label className={styles.filterLabel} htmlFor={`screener-${field}`}>
        {t(`${p}fields.${field}`)}
      </label>
      <div className={styles.filterSelectWrap}>
        <Select
          id={`screener-${field}`}
          size="small"
          className={styles.screenerSelect}
          popupClassName={styles.screenerSelectDropdown}
          getPopupContainer={() => document.body}
          virtual={false}
          listHeight={256}
          value={values[field] || undefined}
          placeholder={anyLabel}
          allowClear
          onChange={(val) => updateField(field, (val as string) ?? "")}
          options={getOptionsForField(field)}
        />
      </div>
    </div>
  );

  return (
    <div className={styles.filtersCard}>
      <div className={styles.filterTabs} role="tablist">
        {filterTabs.map((tab) => {
          const count = appliedCountByTab[tab.key];
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={filterTab === tab.key}
              className={`${styles.filterTab} ${filterTab === tab.key ? styles.filterTabActive : ""}`}
              onClick={() => onFilterTabChange(tab.key)}
            >
              {tab.label}
              {count > 0 && (
                <span className={styles.filterTabBadge} aria-label={String(count)}>
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {showDescriptiveBlock && (
        <div className={styles.filterGroup}>
          {filterTab === "descriptive" && (
            <p className={styles.filterGroupTitle}>{t(`${p}groups.descriptive`)}</p>
          )}
          <div className={styles.filterGrid}>
            {DESCRIPTIVE_FILTER_FIELDS.map(renderField)}
          </div>
        </div>
      )}

      {showRankingBlock && (
        <div className={styles.filterGroup}>
          <p className={styles.filterGroupTitle}>{t(`${p}groups.ranking`)}</p>
          <div className={styles.filterGrid}>
            {RANKING_FILTER_FIELDS.map(renderField)}
          </div>
        </div>
      )}

      {showSingleGrid && (
        <div className={styles.filterGroup}>
          <div className={styles.filterGrid}>
            {singleGridFields.map(renderField)}
          </div>
        </div>
      )}

      <div className={styles.filterActions}>
        <Checkbox
          checked={values.halalOnly}
          onChange={(e) =>
            onChange({ ...values, halalOnly: e.target.checked })
          }
        >
          {t(`${p}halalOnly`)}
        </Checkbox>
        <div className={styles.filterActionButtons}>
          <Button size="small" onClick={onClear}>
            {t(`${p}clear`)}
          </Button>
          <Button size="small" type="primary" loading={isApplying} onClick={onApply}>
            {t(`${p}apply`)}
          </Button>
          <Button size="small" onClick={onShare}>
            {t(`${p}share`)}
          </Button>
        </div>
      </div>
    </div>
  );
}
