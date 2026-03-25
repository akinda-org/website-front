import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./SideBar";
import { SidebarProvider } from "./SideBar/SidebarContext";
import { NotificationWebSocketProvider } from "./NotificationWebSocketProvider";

const { Content } = AntLayout;

const useStyles = createUseStyles({
  layout: {
    padding: 0,
    background: "#F9FAFB",
    position: "sticky",
    height: "100vh",
    overflow: "hidden",
  },
  content: {
    background: "#fff",
    borderTopLeftRadius: 40,
    height: "100vh",
    overflowY: "auto",
    // transition: "margin-left 0.3s ease",
  },
  contentWrapper: {
    padding: "24px 32px 48px",
    // animation: "$fadeIn 0.3s ease-in-out",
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

  return (
    <NotificationWebSocketProvider>
      <AntLayout className={classes.layout}>
        <Sidebar />
        <Content className={classes.content}>
          <Header />
        <div className={classes.contentWrapper}>
          <Outlet />
        </div>
      </Content>
    </AntLayout>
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
