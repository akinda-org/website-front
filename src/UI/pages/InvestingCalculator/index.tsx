import { createUseStyles } from "react-jss";
import { useAuth } from "../../../api/auth/AuthProvider";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";

const useStyles = createUseStyles(() => ({
  container: {
    width: "105%",
    height: "calc(100vh - 72px - 20px)", // 72px header + 64px padding (32px top + 32px bottom)
    display: "flex",
    flexDirection: "column",
    margin: "-32px", // Remove layout padding
    "@media (max-width: 992px)": {
      margin: "-16px", // Remove layout padding on mobile
      height: "calc(100vh - 72px - 32px)", // 72px header + 32px padding (16px top + 16px bottom)
    },
  },
  iframe: {
    width: "100%",
    height: "100%",
    border: "none",
    flex: 1,
  },
}));

export default function InvestingCalculator() {
  const { user } = useAuth();
  const classes = useStyles();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={classes.container}>
      <iframe
        src="https://compound-calculators.lovable.app"
        className={classes.iframe}
        title="Investing Calculator"
        allow="clipboard-read; clipboard-write; fullscreen"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation allow-modals"
      />
    </div>
  );
}
