import { Layout as AntLayout, Drawer, Flex, Image } from "antd";
import { useState } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate } from "react-router-dom";
import classNames from "classnames";
import { motion } from "framer-motion";
import { MenuFoldOutlined, MenuUnfoldOutlined } from "@ant-design/icons";
import { Color } from "../../../../assets/colors";
import { MenuIcon } from "../../../../assets/icons";
import { useIsMobile } from "../../../../hooks/useIsMobile";
import { Paths, PathGenerators } from "../../../../router/paths";
import { Menu } from "./Menu";
import { menuItems } from "./menuItems";
import { useAuth } from "../../../../api/auth/AuthProvider";
import { useSidebar } from "./SidebarContext";
import { ProfileMenu } from "../Header/ProfileMenu";
import { StockSearch } from "../../../components/StockSearch";
import { Button } from "../../../components/CustomAntdComponents/Button";

const useStyle = createUseStyles(() => ({
  header: {
    padding: "16px",
    borderBottom: `1px solid ${Color.border.secondary}`,
    gap: "12px",
  },
  searchContainer: {
    flex: 1,
    maxWidth: "300px",
    position: "relative",
    top: -2,
  },
  contentBlock: {
    border: "1px solid #e8e8e8",
    borderRadius: "20px",
    height: "calc(100% - 8px)",
    width: "100%",
    maxHeight: "932px",
    padding: "20px",
    overflow: "auto",
  },
  logo: {
    marginBottom: "20px",
    height: "32px",
  },
  sidebar: {
    position: "relative",
    top: "4px",
    left: "4px",
    zIndex: 4,
    transition: "all 0.3s ease",
  },
  toggleButton: {
    position: "absolute",
    top: "20px",
    right: "-12px",
    zIndex: 10,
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
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  const { Sider } = AntLayout;

  return isMobile ? (
    <>
      <Flex justify="space-between" align="center" className={classes.header}>
        <Link to={Paths.HOME}>
          <Image
            preview={false}
            src="/Logomark.png"
            alt="logo"
            width={48}
            height={48}
          />
        </Link>
        <div className={classes.searchContainer}>
          <StockSearch
            width="100%"
            placeholder="Search stocks..."
            onSelect={handleStockSelect}
          />
        </div>
        <Flex gap={8} align="center">
          <Button
            style={{ width: 38, height: 38 }}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </Button>
          <ProfileMenu />
        </Flex>
      </Flex>
      <Drawer
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={300}
      >
        {menuItems[
          (user?.role?.name as keyof typeof menuItems) || "unauthorized"
        ]?.map((item) => (
          <Menu items={item} />
        ))}
        {!user && (
          <Flex gap={"8px"}>
            <Link to={Paths.LOGIN}>
              <Button type="default">Login</Button>
            </Link>
            <Link to={Paths.SIGN_UP}>
              <Button type="primary">Sign up</Button>
            </Link>
          </Flex>
        )}
      </Drawer>
    </>
  ) : (
    <Sider
      width={isCollapsed ? 80 : 300}
      theme="light"
      className={classNames(classes.sidebar, {
        [classes.collapsedSidebar]: isCollapsed,
      })}
      style={{
        position: "relative",
        top: "4px",
        left: "4px",
        zIndex: 4,
        transition: "width 0.3s ease",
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
          ]?.map((item) => (
            <Menu items={item} isCollapsed={isCollapsed} />
          ))}
        </motion.div>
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
