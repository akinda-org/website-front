import { createUseStyles } from "react-jss";
import { Outlet } from "react-router-dom";
import { MobileBottomNav } from "../../components/MobileBottomNav";
import { MobileHeader } from "../../components/MobileHeader";

const useStyles = createUseStyles({
  root: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "#f8fafc",
  },
  main: {
    flex: 1,
    overflowY: "auto",
    WebkitOverflowScrolling: "touch",
  },
});

export const MobileLayout = () => {
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <MobileHeader />
      <main className={classes.main}>
        <Outlet />
      </main>
      <MobileBottomNav />
    </div>
  );
};
