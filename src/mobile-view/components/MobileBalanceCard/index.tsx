import { createUseStyles } from "react-jss";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  card: {
    background: "#0f172b",
    borderRadius: 16,
    padding: 24,
    margin: "0 16px 24px",
    boxShadow: "0px 10px 15px -3px rgba(0,0,0,0.1), 0px 4px 6px -4px rgba(0,0,0,0.1)",
    position: "relative" as const,
    overflow: "hidden",
  },
  blur: {
    position: "absolute",
    top: -64,
    left: "50%",
    transform: "translateX(-50%)",
    width: 256,
    height: 256,
    borderRadius: "50%",
    background: "#615fff",
    opacity: 0.2,
    filter: "blur(64px)",
  },
  label: {
    fontSize: 14,
    fontWeight: 500,
    color: "#90a1b9",
    lineHeight: "20px",
    marginBottom: 4,
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  demoBadge: {
    fontSize: 12,
    fontWeight: 600,
    color: "#90a1b9",
    letterSpacing: "0.02em",
    textTransform: "uppercase" as const,
  },
  amount: {
    fontSize: 30,
    fontWeight: 700,
    color: "#fff",
    lineHeight: "36px",
    letterSpacing: "0.4px",
    marginBottom: 24,
  },
  row: {
    display: "flex",
    gap: 16,
    paddingTop: 16,
    borderTop: "1px solid rgba(49,65,88,0.5)",
  },
  col: {
    flex: 1,
  },
  colLabel: {
    fontSize: 12,
    fontWeight: 500,
    color: "#90a1b9",
    lineHeight: "16px",
    marginBottom: 4,
  },
  colValue: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 16,
    fontWeight: 600,
    color: Color.success[500],
    lineHeight: "24px",
  },
});

interface MobileBalanceCardProps {
  totalBalance?: string;
  daysGain?: string;
  totalProfit?: string;
  /** When true, shows "Demo" on the right side of the card (e.g. no token) */
  showDemo?: boolean;
}

export const MobileBalanceCard = ({
  totalBalance = "$24,562.00",
  daysGain = "$312.45",
  totalProfit = "$4,230.12",
  showDemo = false,
}: MobileBalanceCardProps) => {
  const classes = useStyles();

  return (
    <div className={classes.card}>
      <div className={classes.blur} aria-hidden />
      <div className={classes.topRow}>
        <div className={classes.label}>Total Balance</div>
        {showDemo && <span className={classes.demoBadge}>Demo</span>}
      </div>
      <div className={classes.amount}>{totalBalance}</div>
      <div className={classes.row}>
        <div className={classes.col}>
          <div className={classes.colLabel}>Day&apos;s Gain</div>
          <div className={classes.colValue}>
            <span aria-hidden>↑</span>
            {daysGain}
          </div>
        </div>
        <div className={classes.col}>
          <div className={classes.colLabel}>Total Profit</div>
          <div className={classes.colValue}>
            <span aria-hidden>↑</span>
            {totalProfit}
          </div>
        </div>
      </div>
    </div>
  );
};
