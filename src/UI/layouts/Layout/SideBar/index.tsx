import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import classNames from "classnames";
import { motion } from "framer-motion";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { Paths } from "../../../../router/paths";
import { Menu } from "./Menu";
import { menuItems } from "./menuItems";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { useSidebar } from "./SidebarContext";
import { MobileSidebar } from "./MobileSidebar";

const useStyle = createUseStyles(() => ({
  sidebarWrapper: {
    position: "relative",
    flexShrink: 0,
    height: "100vh",
  },
  contentBlock: {
    border: "1px solid #E9EAEB",
    borderRadius: "12px",
    height: "100%",
    width: "100%",
    padding: "20px",
    overflow: "auto",
    background: "#FFFFFF",
    boxShadow: "0 1px 2px rgba(10, 13, 18, 0.05)",
  },
  logo: {
    marginBottom: "20px",
    height: "32px",
  },
  sidebar: {
    height: "100%",
    transition: "all 0.3s ease",
  },
  toggleButton: {
    position: "absolute",
    top: "20px",
    right: "-12px",
    zIndex: 51,
    background: "#fff",
    border: "1px solid #e8e8e8",
    borderRadius: "50%",
    width: "24px",
    height: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    "&:hover": {
      background: "#f5f5f5",
    },
  },
  collapsedSidebar: {
    width: "80px !important",
    minWidth: "80px !important",
    maxWidth: "80px !important",
  },
  logoCollapsed: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "20px",
  },
  logoImage: {
    transition: "all 0.3s ease",
  },
  logoImageCollapsed: {
    width: "32px",
    height: "32px",
  },
}));

export const Sidebar = () => {
  const { user } = useAuth();
  const { isCollapsed, toggleSidebar } = useSidebar();
  const classes = useStyle();
  const isMobile = useIsMobile();

  const { Sider } = AntLayout;

  if (isMobile) {
    return <MobileSidebar />;
  }

  return (
    <div
      className={classes.sidebarWrapper}
      style={{ width: isCollapsed ? 80 : 260, transition: "width 0.3s ease" }}
    >
      <Sider
        width={isCollapsed ? 80 : 260}
        theme="light"
        className={classNames(classes.sidebar, {
          [classes.collapsedSidebar]: isCollapsed,
        })}
        style={{
          height: "100%",
          transition: "width 0.3s ease",
          background: "#FFFFFF",
        }}
      >
        <div className={classes.contentBlock}>
          <div className={isCollapsed ? classes.logoCollapsed : classes.logo}>
            <Link to={Paths.HOME}>
              <motion.img
                src={isCollapsed ? "/Logomark.png" : "/Logo.svg"}
                alt="logo"
                className={`${classes.logoImage} ${
                  isCollapsed ? classes.logoImageCollapsed : ""
                }`}
                animate={{
                  width: isCollapsed ? 32 : "auto",
                  height: isCollapsed ? 32 : "auto",
                }}
                transition={{
                  duration: 0.3,
                  ease: "easeInOut",
                }}
              />
            </Link>
          </div>
          <motion.div
            animate={{
              opacity: 1,
            }}
            transition={{ duration: 0.2 }}
          >
            {menuItems[
              (user?.role?.name as keyof typeof menuItems) || "unauthorized"
            ]?.map((item, index) => (
              <Menu key={item[0]?.key || index} items={item} isCollapsed={isCollapsed} />
            ))}
          </motion.div>
        </div>
      </Sider>

      <motion.div
        className={classes.toggleButton}
        onClick={toggleSidebar}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </motion.div>
    </div>
  );
};
