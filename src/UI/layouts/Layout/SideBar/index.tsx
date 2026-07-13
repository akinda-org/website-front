import { Layout as AntLayout } from "antd";
import { createUseStyles } from "react-jss";
import { Link } from "react-router-dom";
import classNames from "classnames";
import { motion } from "framer-motion";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { useIsIOS } from "../../../../hooks/useIsIOS";
import { Paths } from "../../../../router/paths";
import { Menu, type MenuItem } from "./Menu";
import { getMenuItemsForRole } from "./menuItems";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { useSidebar } from "./SidebarContext";
import { MobileSidebar } from "./MobileSidebar";
import { trackSidebarSectionClicked } from "../../../../analytics/amplitudeTracking";
import { getSidebarMenuItemsWithMeta } from "../../../../analytics/sidebarMenuTracking";

const useStyle = createUseStyles(() => ({
  sidebarColumn: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    width: "100%",
    height: "100%",
  },
  contentBlock: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    border: "1px solid var(--app-border)",
    borderRadius: "12px",
    width: "100%",
    height: "100%",
    padding: "20px",
    overflow: "hidden",
    background: "var(--sidebar-bg)",
    boxShadow: "0 1px 2px rgba(10, 13, 18, 0.05)",
    transition: "background 0.2s ease, border-color 0.2s ease",
  },
  menuScrollArea: {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    overflowX: "hidden",
  },
  logo: {
    marginBottom: "20px",
    height: "32px",
  },
  sidebar: {
    position: "sticky",
    top: 0,
    alignSelf: "stretch",
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    minHeight: "100vh",
    maxHeight: "100vh",
    background: "var(--sidebar-bg) !important",
    "& .ant-layout-sider-children": {
      display: "flex",
      flexDirection: "column",
      flex: 1,
      minHeight: 0,
      height: "100%",
    },
    zIndex: 110,
    transition: "all 0.3s ease",
  },
  toggleButton: {
    position: "absolute",
    top: "20px",
    right: "-12px",
    zIndex: 120,
    background: "var(--sidebar-toggle-bg)",
    border: "1px solid var(--sidebar-toggle-border)",
    borderRadius: "50%",
    width: "24px",
    height: "24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
    color: "var(--menu-link-hover)",
    transition: "background 0.2s ease, border-color 0.2s ease",
    "&:hover": {
      background: "var(--sidebar-toggle-hover)",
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
  const isIOS = useIsIOS();
  const roleName = user?.role?.name;
  const roleMenuGroups = getMenuItemsForRole(roleName, {
    hideSubscriptions: isIOS,
  });
  const sidebarMenuMetaByKey = new Map(
    getSidebarMenuItemsWithMeta(roleName).map((entry) => [
      entry.item.key,
      entry,
    ]),
  );

  const handleSidebarItemClick = (
    item: MenuItem,
    meta: { section_position: number; section_category: string },
  ) => {
    const resolved = sidebarMenuMetaByKey.get(item.key);
    trackSidebarSectionClicked({
      section_name: item.labelKey,
      section_position: resolved?.section_position ?? meta.section_position,
      section_category: resolved?.section_category ?? meta.section_category,
    });
  };

  const { Sider } = AntLayout;

  if (isMobile) {
    return <MobileSidebar />;
  }

  return (
    <Sider
      width={isCollapsed ? 80 : 260}
      theme="light"
      className={classNames(classes.sidebar, {
        [classes.collapsedSidebar]: isCollapsed,
      })}
      style={{ transition: "width 0.3s ease" }}
    >
      <div className={classes.sidebarColumn}>
        <div className={classes.contentBlock}>
          <div className={classes.menuScrollArea}>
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
              {roleMenuGroups.map((item, index) => (
                <Menu
                  key={item[0]?.key || index}
                  items={item}
                  isCollapsed={isCollapsed}
                  onItemClick={handleSidebarItemClick}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </div>

      <motion.div
        className={classes.toggleButton}
        onClick={toggleSidebar}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </motion.div>
    </Sider>
  );
};
