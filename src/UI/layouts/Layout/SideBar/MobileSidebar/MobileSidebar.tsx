import { Drawer, Flex, Image } from "antd";
import { useState, useEffect } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { MenuIcon } from "../../../../../assets/icons";
import { Paths, PathGenerators } from "../../../../../router/paths";
import { Menu } from "../Menu";
import { menuItems } from "../menuItems";
import { useAuth } from "../../../../../api/auth/AuthProvider";
import { ProfileMenu } from "../../Header/ProfileMenu";
import { StockSearch } from "../../../../components/StockSearch";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { NotificationsMenu } from "../../Header/NotificationsMenu";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../../../../components/LanguageSwitcher";
import { ThemeToggle } from "../ThemeToggle";

const useStyle = createUseStyles(() => ({
  drawerFooter: {
    flexShrink: 0,
    marginTop: "auto",
    padding: "16px 20px",
    borderTop: "1px solid var(--app-border)",
    background: "var(--sidebar-bg)",
    transition: "background 0.2s ease, border-color 0.2s ease",
  },
  drawerBodyInner: {
    flex: 1,
    minHeight: 0,
    overflow: "auto",
    padding: "24px",
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    padding: "16px",
    paddingTop: "calc(16px + env(safe-area-inset-top))",
    borderBottom: "1px solid var(--app-border)",
    gap: "12px",
    background: "var(--header-bg)",
    transition: "background 0.2s ease, border-color 0.2s ease",
  },
  searchContainer: {
    flex: 1,
    maxWidth: "300px",
    position: "relative",
    top: -2,
  },
  drawerMenu: {
    paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
  },
  drawerAuthButtons: {
    padding: "16px 0",
    paddingBottom: "calc(16px + env(safe-area-inset-bottom))",
    borderTop: "1px solid var(--app-border)",
    marginTop: "auto",
  },
}));

export const MobileSidebar = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const classes = useStyle();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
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
            placeholder={t("layout.searchStocks")}
            onSelect={handleStockSelect}
          />
        </div>
        <Flex gap={8} align="center">
          <LanguageSwitcher />
          <Button
            style={{ minWidth: 44, minHeight: 44 }}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </Button>
          <NotificationsMenu />
          <ProfileMenu />
        </Flex>
      </Flex>

      <Drawer
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        width={300}
        zIndex={60}
        styles={{
          body: {
            padding: 0,
            display: "flex",
            flexDirection: "column",
            height: "100%",
          },
          header: {
            paddingTop: "calc(16px + env(safe-area-inset-top))",
          },
        }}
      >
        <div className={classes.drawerBodyInner}>
          {menuItems[
            (user?.role?.name as keyof typeof menuItems) || "unauthorized"
          ]?.map((item, index) => (
            <Menu key={item[0]?.key || index} items={item} />
          ))}
          {!user && (
            <Flex gap={"8px"}>
              <Link to={Paths.LOGIN}>
                <Button type="default" style={{ minHeight: 44 }}>
                  {t("layout.login")}
                </Button>
              </Link>
              <Link to={Paths.SIGN_UP}>
                <Button type="primary" style={{ minHeight: 44 }}>
                  {t("layout.signUp")}
                </Button>
              </Link>
            </Flex>
          )}
        </div>
        <div className={classes.drawerFooter}>
          <ThemeToggle />
        </div>
      </Drawer>
    </>
  );
};
