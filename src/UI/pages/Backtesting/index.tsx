import { createUseStyles } from "react-jss";
import { useAuth } from "../../../api/auth/AuthProvider";
import { LockDisplay } from "../../components/LockDisplay/LockDisplay";

const useStyles = createUseStyles(() => ({
  container: {
    width: "105%",
    height: "calc(100vh - 72px - 20px)",
    display: "flex",
    flexDirection: "column",
    margin: "-32px",
    "@media (max-width: 992px)": {
      margin: "-16px",
      height: "calc(100vh - 72px - 32px)",
    },
  },
  iframe: {
    width: "100%",
    height: "100%",
    border: "none",
    flex: 1,
  },
}));

export default function Backtesting() {
  const { user } = useAuth();
  const classes = useStyles();

  if (!user) {
    return <LockDisplay />;
  }

  return (
    <div className={classes.container}>
      <iframe
        src="https://backtestingportfolios.lovable.app/"
        className={classes.iframe}
        title="Portfolio Backtesting"
        allow="clipboard-read; clipboard-write; fullscreen"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation allow-modals"
      />
    </div>
  );
}
