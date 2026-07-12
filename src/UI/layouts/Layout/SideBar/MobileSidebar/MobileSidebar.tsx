import { Drawer, Flex, Image } from "antd";
import { useState, useEffect } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { MenuIcon } from "../../../../../assets/icons";
import { Paths, PathGenerators } from "../../../../../router/paths";
import { Menu } from "../Menu";
import { getMenuItemsForRole } from "../menuItems";
import { useAuth } from "../../../../../api/auth/AuthProvider";
import { useIsIOS } from "../../../../../hooks/useIsIOS";
import { ProfileMenu } from "../../Header/ProfileMenu";
import { StockSearch } from "../../../../components/StockSearch";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { NotificationsMenu } from "../../Header/NotificationsMenu";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "../../../../../components/LanguageSwitcher";
import { trackSidebarSectionClicked } from "../../../../../analytics/amplitudeTracking";
import {
  getSidebarMenuItemsWithMeta,
} from "../../../../../analytics/sidebarMenuTracking";
import type { MenuItem } from "../Menu";

const useStyle = createUseStyles(() => ({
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
  drawerUserRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 12,
    paddingBottom: 16,
    marginBottom: 8,
    borderBottom: "1px solid var(--app-border)",
  },
  drawerProfileLabel: {
    fontSize: 16,
    fontWeight: 600,
    lineHeight: "24px",
    color: "var(--app-text-heading)",
  },
  mobileShell: {
    flexShrink: 0,
    width: "100%",
  },
}));

export const MobileSidebar = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const classes = useStyle();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);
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

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div className={classes.mobileShell}>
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
          {user ? <NotificationsMenu /> : null}
        </Flex>
      </Flex>

      <Drawer
        placement="right"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        destroyOnClose
        width={300}
        zIndex={60}
        maskClosable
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
          {user ? (
            <div className={classes.drawerUserRow}>
              <span className={classes.drawerProfileLabel}>
                {t("layout.profileLabel")}
              </span>
              <ProfileMenu />
            </div>
          ) : null}
          {roleMenuGroups.map((item, index) => (
            <Menu
              key={item[0]?.key || index}
              items={item}
              onItemClick={handleSidebarItemClick}
            />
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
      </Drawer>
    </div>
  );
};
