import React from "react";
import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../assets/colors";
import { PieChartComponent } from "../../../../../../../components/Charts/PieChart";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    padding: "24px",
    display: "grid",
    gridTemplateColumns: "1fr 277px",
    gap: "32px",
    alignItems: "center",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: "0 0 24px 0",
    gridColumn: "1 / -1",
  },
  cardsContainer: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },
  dataCard: {
    borderRadius: "8px",
    padding: "16px",
    border: `1px solid ${Color.border.secondary}`,
  },
  cardValue: {
    fontSize: "24px",
    fontWeight: 700,
    color: "#181d27",
    lineHeight: "32px",
    margin: "0 0 4px 0",
  },
  cardUnit: {
    fontSize: "14px",
    color: "#6B7280",
    fontWeight: 500,
    marginLeft: "4px",
  },
  cardAdditionalValue: {
    fontSize: "14px",
    color: "#6B7280",
    fontWeight: 500,
    margin: "4px 0 0 0",
  },
  cardLabel: {
    fontSize: "14px",
    color: "#6B7280",
    fontWeight: 500,
    margin: "8px 0 0 0",
  },
});

interface DataCardProps {
  value: string;
  unit?: string;
  additionalValue?: string;
  label: string;
}

const DataCard: React.FC<DataCardProps> = ({
  value,
  unit,
  additionalValue,
  label,
}) => {
  const classes = useStyles();

  return (
    <div className={classes.dataCard}>
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <span className={classes.cardValue}>{value}</span>
        {unit && <span className={classes.cardUnit}>({unit})</span>}
      </div>
      {additionalValue && (
        <div className={classes.cardAdditionalValue}>{additionalValue}</div>
      )}
      <div className={classes.cardLabel}>{label}</div>
    </div>
  );
};

export const MSFTStockInstitutionalOwnershipInsiderOwnership = () => {
  const classes = useStyles();

  const ownershipData = [
    {
      name: "Institutional Ownership",
      value: 71.83,
      color: "#10B981",
    },
    {
      name: "Insider Ownership",
      value: 6.02,
      color: "#2563EB",
    },
    {
      name: "Other",
      value: 22.15,
      color: "#8B5CF6",
    },
  ];

  return (
    <div className={classes.container}>
      <h3 className={classes.title}>
        MSFT Stock Institutional Ownership and Insider Ownership - Microsoft
        Corp
      </h3>

      <div className={classes.cardsContainer}>
        <DataCard value="7432.54" unit="Mil" label="Shares outstanding" />
        <DataCard
          value="71.83%"
          additionalValue="7430.2434 (Mil)"
          label="Institutional Ownership"
        />
        <DataCard
          value="6.02%"
          additionalValue="7430.2434 (Mil)"
          label="Insider Ownership"
        />
        <DataCard
          value="99.97%"
          additionalValue="7430.2434 (Mil)"
          label="Float Percentage of TSO"
        />
      </div>

      <PieChartComponent data={ownershipData} />
    </div>
  );
};
