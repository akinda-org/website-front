import { createUseStyles } from "react-jss";
import { Color } from "../../../../../../../../../src/assets/colors";

const useStyles = createUseStyles({
  container: {
    backgroundColor: "white",
    borderRadius: "12px",
    border: `1px solid ${Color.border.secondary}`,
    overflow: "hidden",
  },
  header: {
    padding: "20px 24px 16px 24px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: "28px",
    color: "#181d27",
    margin: 0,
  },
  divider: {
    height: "1px",
    backgroundColor: Color.border.secondary,
    margin: "16px 0 20px 0",
  },
  metricsContainer: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(193px, 1fr))",
    gap: "24px",
    padding: "0 24px 24px 24px",
  },
  metricItem: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: "120px",
  },
  metricLabel: {
    fontSize: "16px",
    fontWeight: 400,
    lineHeight: "24px",
    color: Color.text.quaternary["500"],
    marginBottom: "8px",
    textAlign: "center",
  },
  metricValue: {
    lineHeight: "38px",
    fontSize: "30px",
    fontWeight: 600,
    color: "#181d27",
    textAlign: "center",
  },
});

export const DividendSummary = () => {
  const classes = useStyles();

  const dividendMetrics = [
    {
      label: "Div Yield (FWD)",
      value: "0.76%",
    },
    {
      label: "Annual Payout (FWD)",
      value: "$3.32%",
    },
    {
      label: "Payout Ratio",
      value: "25.04%",
    },
    {
      label: "5 Year Growth Rate",
      value: "10.25%",
    },
    {
      label: "Dividend growth",
      value: "20 years",
    },
  ];

  return (
    <div className={classes.container}>
      <div className={classes.header}>
        <h3 className={classes.title}>Dividend Summary</h3>
        <div className={classes.divider} />
      </div>

      <div className={classes.metricsContainer}>
        {dividendMetrics.map((metric, index) => (
          <div key={index} className={classes.metricItem}>
            <div className={classes.metricLabel}>{metric.label}</div>
            <div className={classes.metricValue}>{metric.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
