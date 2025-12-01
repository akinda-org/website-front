import React, { useState } from "react";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";
import Tabs from "../../../../../../../components/CustomAntdComponents/Tabs";
import CustomSelect, {
  type OptionType,
} from "../../../../../../../components/CustomSelect/CustomSelect";
import { useIsMobile } from "../../../../../../../../hooks/useIsMobile";

interface FinancialsTableTitleProps {
  companyName?: string;
  currency?: string;
  fiscalYearDescription?: string;
  activeReportType?: string;
  activePeriod?: string;
  onReportTypeChange?: (type: string) => void;
  onPeriodChange?: (period: string) => void;
}

const useStyles = createUseStyles({
  header: {
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  title: {
    fontSize: "18px",
    fontWeight: "600",
    lineHeight: "28px",
    color: Color.text.secondary[700],
    margin: 0,
  },
  subtitle: {
    fontSize: "14px",
    lineHeight: "20px",
    color: Color.text.tertiary[600],
    margin: 0,
  },
  filtersBar: {
    borderBottom: `1px solid ${Color.border.secondary}`,
    padding: "12px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  tabsContainer: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  selectContainer: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
    width: "100%",
    flexWrap: "wrap",
    "& > *": {
      flex: 1,
    },
  },
});

export const FinancialsTableTitle: React.FC<FinancialsTableTitleProps> = ({
  companyName = "Income Statement",
  currency = "USD",
  fiscalYearDescription,
  activeReportType: controlledReportType,
  activePeriod: controlledPeriod,
  onReportTypeChange,
  onPeriodChange,
}) => {
  const classes = useStyles();
  const isMobile = useIsMobile();
  const [localReportType, setLocalReportType] = useState("Income");
  const [localPeriod, setLocalPeriod] = useState("Annual");

  // Use controlled values if provided, otherwise use local state
  const activeReportType = controlledReportType || localReportType;
  const activePeriod = controlledPeriod || localPeriod;

  const reportTypeItems = [
    { key: "Income", label: "Income" },
    { key: "Balance Sheet", label: "Balance Sheet" },
    { key: "Cash Flow", label: "Cash Flow" },
    { key: "Ratios", label: "Ratios" },
  ];

  const periodItems = [
    { key: "Annual", label: "Annual" },
    { key: "Quarterly", label: "Quarterly" },
  ];

  // Convert items to CustomSelect format
  const reportTypeOptions: OptionType[] = reportTypeItems.map((item) => ({
    value: item.key,
    label: item.label,
  }));

  const periodOptions: OptionType[] = periodItems.map((item) => ({
    value: item.key,
    label: item.label,
  }));

  const handleReportTypeChange = (key: string) => {
    if (!controlledReportType) {
      setLocalReportType(key);
    }
    onReportTypeChange?.(key);
  };

  const handlePeriodChange = (key: string) => {
    if (!controlledPeriod) {
      setLocalPeriod(key);
    }
    onPeriodChange?.(key);
  };

  const handleReportTypeSelectChange = (value: string | undefined) => {
    if (value) {
      handleReportTypeChange(value);
    }
  };

  const handlePeriodSelectChange = (value: string | undefined) => {
    if (value) {
      handlePeriodChange(value);
    }
  };

  const defaultSubtitle = fiscalYearDescription
    ? `Financials in millions ${currency}. ${fiscalYearDescription}.`
    : `Financials in millions ${currency}. Fiscal year is January - December.`;

  return (
    <>
      <div className={classes.filtersBar}>
        {isMobile ? (
          <div className={classes.selectContainer}>
            <CustomSelect
              value={activeReportType}
              onChange={handleReportTypeSelectChange}
              placeholder="Select report type"
              options={reportTypeOptions}
            />
            <CustomSelect
              value={activePeriod}
              onChange={handlePeriodSelectChange}
              placeholder="Select period"
              options={periodOptions}
            />
          </div>
        ) : (
          <>
            <div className={classes.tabsContainer}>
              <Tabs
                activeKey={activeReportType}
                items={reportTypeItems}
                onChange={handleReportTypeChange}
              />
            </div>
            <div className={classes.tabsContainer}>
              <Tabs
                activeKey={activePeriod}
                items={periodItems}
                onChange={handlePeriodChange}
              />
            </div>
          </>
        )}
      </div>
      <div className={classes.header}>
        <h3 className={classes.title}>{companyName}</h3>
        <p className={classes.subtitle}>{defaultSubtitle}</p>
      </div>
    </>
  );
};
