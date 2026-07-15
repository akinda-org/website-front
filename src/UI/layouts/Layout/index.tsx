import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Header } from "./Header";
import { Sidebar } from "./SideBar";
import { SidebarProvider } from "./SideBar/SidebarContext";
import { NotificationWebSocketProvider } from "./NotificationWebSocketProvider";
import { LandingFooter } from "../../pages/Home/components/landing/LandingFooter";

const { Content } = AntLayout;

const EMBEDDED_APP_PATHS: readonly string[] = [
  Paths.AKINDA_AI,
  Paths.GAMES,
  Paths.BACKTESTING,
];

const useStyles = createUseStyles({
  layoutWrapper: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    background: "var(--app-bg)",
    paddingTop: "env(safe-area-inset-top)",
    paddingBottom: "env(safe-area-inset-bottom)",
    transition: "background 0.2s ease",
  },
  mainRow: {
    display: "flex",
    flex: 1,
    minHeight: 0,
    alignItems: "stretch",
  },
  layout: {
    padding: 0,
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    display: "flex",
    flexDirection: "row",
    background: "var(--app-bg)",
    "@media (max-width: 1167px)": {
      flexDirection: "column",
    },
  },
  content: {
    background: "var(--app-surface)",
    borderTopLeftRadius: 40,
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "visible",
    transition: "background 0.2s ease",
  },
  contentScroll: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    overflowX: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  contentScrollEmbedded: {
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
  },
  contentWrapper: {
    padding: "24px 32px 48px",
    "@media (max-width: 1167px)": {
      padding: "16px",
      paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
    },
  },
  contentWrapperEmbedded: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  "@keyframes fadeIn": {
    "0%": {
      opacity: 0.8,
      transform: "translateY(20px)",
    },
    "50%": {
      opacity: 0.8,
      transform: "translateY(10px)",
    },
    "100%": {
      opacity: 1,
      transform: "translateY(0)",
    },
  },
  /** Stock screener: hide global landing footer on small screens (page has its own content). */
  stockScreenerFooterWrap: {
    "@media (max-width: 768px)": {
      display: "none",
    },
  },
});

/** Same footer as home (LandingFooter): full width, logo, nav, badges, legal block, socials */
const LANDING_STYLE_FOOTER_PATHS: readonly string[] = [
  Paths.ABOUT_US,
  Paths.ABOUT_FOUNDER,
  Paths.FOR_BUSINESS,
  Paths.STOCK_SCREENER,
  Paths.OUR_MISSION,
  Paths.CONTACT,
  Paths.SHARIAH_SCREENING_METHODOLOGY,
  Paths.PRIVACY_POLICY,
  Paths.TERMS_AND_CONDITIONS,
  Paths.DISCLOSURES,
];

const LayoutContent = () => {
  const classes = useStyles();
  const { pathname } = useLocation();
  const showLandingFooter = LANDING_STYLE_FOOTER_PATHS.includes(pathname);
  const isEmbeddedApp = EMBEDDED_APP_PATHS.includes(pathname);
  const mainScrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!LANDING_STYLE_FOOTER_PATHS.includes(pathname)) return;
    const el = mainScrollRef.current;
    if (el) {
      el.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [pathname]);

  return (
    <NotificationWebSocketProvider>
      <div className={classes.layoutWrapper}>
        <div className={classes.mainRow}>
          <AntLayout className={classes.layout}>
            <Sidebar />
            <Content className={classes.content}>
              <Header />
              <div
                className={
                  isEmbeddedApp
                    ? classes.contentScrollEmbedded
                    : classes.contentScroll
                }
                ref={mainScrollRef}
              >
                <div
                  className={
                    isEmbeddedApp
                      ? classes.contentWrapperEmbedded
                      : classes.contentWrapper
                  }
                >
                  <Outlet />
                </div>
              </div>
            </Content>
          </AntLayout>
        </div>
        {showLandingFooter && (
          <div
            className={
              pathname === Paths.STOCK_SCREENER
                ? classes.stockScreenerFooterWrap
                : undefined
            }
          >
            <LandingFooter />
          </div>
        )}
      </div>
    </NotificationWebSocketProvider>
  );
};

export const Layout = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};
