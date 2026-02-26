import { createUseStyles } from "react-jss";
import { Outlet } from "react-router-dom";

const useStyles = createUseStyles({
  root: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: "24px 16px",
    boxSizing: "border-box",
    background: "linear-gradient(180deg, #f8f7fc 0%, #fff 70%)",
  },
  outlet: {
    width: "100%",
    maxWidth: "360px",
  },
});

export const MobileAuthLayout = () => {
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <div className={classes.outlet}>
        <Outlet />
      </div>
    </div>
  );
};
