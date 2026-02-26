import { createUseStyles } from "react-jss";
import { NavLink, useLocation } from "react-router-dom";
import {
  HomeOutlined,
  PieChartOutlined,
  SearchOutlined,
  TeamOutlined,
  LineChartOutlined,
} from "@ant-design/icons";
import { Paths } from "../../../router/paths";
import { Color } from "../../../assets/colors";

const useStyles = createUseStyles({
  nav: {
    position: "sticky",
    bottom: 0,
    zIndex: 10,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-around",
    padding: "8px 8px 0",
    background: "#fff",
    borderTop: `1px solid ${Color.border.secondary}`,
    boxShadow: "0 -4px 6px 0 rgba(0,0,0,0.05)",
  },
  item: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    padding: "4px 0 8px",
    textDecoration: "none",
    color: "#90a1b9",
    fontSize: 10,
    fontWeight: 500,
    transition: "color 0.2s ease",
    "&.active": {
      color: Color.brand.solid,
      "& $itemContent": {
        transform: "translateY(-3px)",
      },
    },
  },
  itemContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    transition: "transform 0.2s ease",
    transform: "translateY(0)",
  },
  iconWrap: {
    width: 24,
    height: 24,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 20,
  },
  activeDotWrapper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 4,
    marginTop: -12,
    marginBottom: -4,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: "50%",
    background: Color.brand.solid,
    transition: "opacity 0.2s ease, transform 0.2s ease",
    "&.visible": {
      opacity: 1,
      transform: "scale(1)",
    },
    "&.hidden": {
      opacity: 0,
      transform: "scale(0.3)",
      pointerEvents: "none",
    },
  },
});

const navItems = [
  { to: Paths.HOME, label: "Home", icon: HomeOutlined },
  { to: Paths.MY_PORTFOLIO, label: "Portfolio", icon: PieChartOutlined },
  { to: Paths.TOP_HALAL_STOCKS, label: "Discover", icon: SearchOutlined },
  { to: Paths.ACADEMY, label: "Community", icon: TeamOutlined },
  { to: Paths.AKINDA_AI, label: "Signals", icon: LineChartOutlined },
];

export const MobileBottomNav = () => {
  const classes = useStyles();
  const location = useLocation();

  return (
    <nav className={classes.nav} role="navigation">
      {navItems.map(({ to, label, icon: Icon }) => {
        const isHome = to === Paths.HOME;
        const isActive =
          isHome ? location.pathname === Paths.HOME || location.pathname === Paths.DASHBOARD
            : location.pathname.startsWith(to);
        return (
          <NavLink
            key={to}
            to={to}
            className={isActive ? `${classes.item} active` : classes.item}
            end={isHome}
          >
            <span className={classes.itemContent}>
              <span className={classes.activeDotWrapper} aria-hidden>
                <span
                  className={`${classes.activeDot} ${isActive ? "visible" : "hidden"}`}
                />
              </span>
              <span className={classes.iconWrap}>
                <Icon />
              </span>
              {label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );
};
