import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./SideBar";
import { SidebarProvider } from "./SideBar/SidebarContext";
import { NotificationWebSocketProvider } from "./NotificationWebSocketProvider";

const { Content } = AntLayout;

const useStyles = createUseStyles({
  layoutWrapper: {
    display: "flex",
    flexDirection: "column",
    height: "100dvh",
    overflow: "hidden",
    background: "#FFFFFF",
    paddingTop: "env(safe-area-inset-top)",
    paddingBottom: "env(safe-area-inset-bottom)",
    "@supports not (height: 100dvh)": {
      height: "100vh",
    },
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
    flexDirection: "row",
    background: "#FFFFFF",
    "@media (max-width: 992px)": {
      flexDirection: "column",
    },
  },
  content: {
    background: "#fff",
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
  },
  contentWrapper: {
    padding: "24px 32px 48px",
    "@media (max-width: 992px)": {
      padding: "16px",
      paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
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
