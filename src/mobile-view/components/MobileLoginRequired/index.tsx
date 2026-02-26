import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import { LockOutlined } from "@ant-design/icons";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  root: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    background: "#fff",
    minHeight: "min(60vh, 400px)",
    borderRadius: "16px 16px 0 0",
  },
  icon: {
    fontSize: 48,
    color: Color.gray[700],
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    fontWeight: 500,
    color: Color.text.secondary["700"],
    lineHeight: 1.5,
    textAlign: "center",
    marginBottom: 24,
    maxWidth: 280,
  },
  loginBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    paddingLeft: 24,
    paddingRight: 24,
    borderRadius: 12,
    background: Color.brand.solid,
    color: "#fff",
    fontSize: 16,
    fontWeight: 600,
    textDecoration: "none",
    border: "none",
    cursor: "pointer",
    "&:hover": {
      background: Color.brand.secondary,
      color: "#fff",
    },
  },
});

export const MobileLoginRequired = () => {
  const classes = useStyles();

  return (
    <div className={classes.root}>
      <LockOutlined className={classes.icon} aria-hidden />
      <p className={classes.message}>Please login to access this content</p>
      <Link to={Paths.LOGIN} className={classes.loginBtn}>
        Login
      </Link>
    </div>
  );
};
