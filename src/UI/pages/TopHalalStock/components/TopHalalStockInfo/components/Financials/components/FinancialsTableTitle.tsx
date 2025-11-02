import React, { useState } from "react";
import Tabs from "../../../../../../../components/CustomAntdComponents/Tabs";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";

interface FinancialsTableTitleProps {
  companyName?: string;
  currency?: string;
  fiscalYearDescription?: string;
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
    borderTop: `1px solid ${Color.border.secondary}`,
    borderBottom: `1px solid ${Color.border.secondary}`,
    padding: "12px 24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabsContainer: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
});

export const FinancialsTableTitle: React.FC<FinancialsTableTitleProps> = ({
  companyName = "Income Statement",
  currency = "USD",
  fiscalYearDescription,
  onReportTypeChange,
  onPeriodChange,
}) => {
  const classes = useStyles();
  const [activeReportType, setActiveReportType] = useState("Income");
  const [activePeriod, setActivePeriod] = useState("Annual");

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

  const handleReportTypeChange = (key: string) => {
    setActiveReportType(key);
    onReportTypeChange?.(key);
  };

  const handlePeriodChange = (key: string) => {
    setActivePeriod(key);
    onPeriodChange?.(key);
  };

  const defaultSubtitle = fiscalYearDescription
    ? `Financials in millions ${currency}. ${fiscalYearDescription}.`
    : `Financials in millions ${currency}. Fiscal year is January - December.`;

  return (
    <>
      <div className={classes.filtersBar}>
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
      </div>
      <div className={classes.header}>
        <h3 className={classes.title}>{companyName}</h3>
        <p className={classes.subtitle}>{defaultSubtitle}</p>
      </div>
    </>
  );
};
