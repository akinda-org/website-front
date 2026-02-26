import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import { useState } from "react";
import { BellOutlined, UserOutlined } from "@ant-design/icons";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";
import { useAuth } from "../../../api/auth/AuthProvider";
import { MobileNotificationsPopup } from "../MobileNotificationsPopup";
import { MobileProfilePopup } from "../MobileProfilePopup";

const useStyles = createUseStyles({
  header: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: 64,
    padding: "0 16px",
    background: "#fff",
    borderBottom: `1px solid ${Color.border.secondary}`,
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  logoIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    background: Color.brand.solid,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    fontWeight: 700,
    lineHeight: 1,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 700,
    color: "#0f172b",
    letterSpacing: "-0.02em",
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    border: "none",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: Color.text.quaternary["500"],
    fontSize: 18,
    cursor: "pointer",
    position: "relative" as const,
  },
  iconBtnActive: {
    background: "#E0E7FF",
    border: `1px solid #C6D2FF`,
    color: Color.brand.solid,
  },
  badge: {
    position: "absolute",
    top: 8,
    right: 20,
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#F04438",
    border: "1px solid #fff",
  },
  loginBtn: {
    height: 40,
    paddingLeft: 16,
    paddingRight: 16,
    borderRadius: 20,
    border: `1px solid ${Color.brand.solid}`,
    background: "transparent",
    color: Color.brand.solid,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    "&:hover": {
      background: Color.gray[50],
      color: Color.brand.secondary,
    },
  },
});

export const MobileHeader = () => {
  const classes = useStyles();
  const { token } = useAuth();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const openNotifications = () => {
    setProfileOpen(false);
    setNotificationsOpen(true);
  };

  const openProfile = () => {
    setNotificationsOpen(false);
    setProfileOpen(true);
  };

  return (
    <>
      <header className={classes.header}>
        <Link to={Paths.HOME} className={classes.logoRow}>
          <div className={classes.logoIcon}>AK</div>
          <span className={classes.logoText}>AKINDA</span>
        </Link>
        <div className={classes.actions}>
          {token && (
            <button
              type="button"
              className={classes.iconBtn}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={openNotifications}
            >
              <BellOutlined />
              <span className={classes.badge} aria-hidden />
            </button>
          )}
          {token ? (
            <button
              type="button"
              className={`${classes.iconBtn} ${profileOpen ? classes.iconBtnActive : ""}`}
              aria-label="Profile"
              aria-expanded={profileOpen}
              onClick={openProfile}
            >
              <UserOutlined />
            </button>
          ) : (
            <Link to={Paths.LOGIN} className={classes.loginBtn}>
              Login
            </Link>
          )}
        </div>
      </header>
      {token && (
        <MobileNotificationsPopup
          open={notificationsOpen}
          onClose={() => setNotificationsOpen(false)}
        />
      )}
      {token && (
        <MobileProfilePopup open={profileOpen} onClose={() => setProfileOpen(false)} />
      )}
    </>
  );
};
