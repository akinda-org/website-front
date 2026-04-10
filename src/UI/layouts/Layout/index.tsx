import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { Outlet, useLocation } from "react-router-dom";
import { Paths } from "../../../router/paths";
import { Header } from "./Header";
import { Sidebar } from "./SideBar";
import { SidebarProvider } from "./SideBar/SidebarContext";
import { NotificationWebSocketProvider } from "./NotificationWebSocketProvider";
import { Footer } from "./Footer";

const { Content } = AntLayout;

const useStyles = createUseStyles({
  layoutWrapper: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
    background: "#F9FAFB",
  },
  mainRow: {
    display: "flex",
    flex: 1,
    minHeight: 0,
  },
  layout: {
    padding: 0,
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
  },
  content: {
    background: "#fff",
    borderTopLeftRadius: 40,
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
  },
  contentWrapper: {
    padding: "24px 32px 48px",
    "@media (max-width: 992px)": {
      padding: "16px",
    },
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
});

const LayoutContent = () => {
  const classes = useStyles();
  const { pathname } = useLocation();
  const showLayoutFooter = pathname !== Paths.HOME;

  return (
    <NotificationWebSocketProvider>
      <div className={classes.layoutWrapper}>
        <div className={classes.mainRow}>
          <AntLayout className={classes.layout}>
            <Sidebar />
            <Content className={classes.content}>
              <Header />
              <div className={classes.contentWrapper}>
                <Outlet />
              </div>
            </Content>
          </AntLayout>
        </div>
        {showLayoutFooter && <Footer />}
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
