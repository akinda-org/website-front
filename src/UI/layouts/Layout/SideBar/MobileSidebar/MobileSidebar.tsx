import { Drawer, Flex, Image } from "antd";
import { useState, useEffect } from "react";
import { createUseStyles } from "react-jss";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Color } from "../../../../../assets/colors";
import { MenuIcon } from "../../../../../assets/icons";
import { Paths, PathGenerators } from "../../../../../router/paths";
import { useIsMobile } from "../../../../../hooks/useIsMobile";
import { Menu } from "../Menu";
import { menuItems } from "../menuItems";
import { useAuth } from "../../../../../api/auth/AuthProvider";
import { ProfileMenu } from "../../Header/ProfileMenu";
import { StockSearch } from "../../../../components/StockSearch";
import { Button } from "../../../../components/CustomAntdComponents/Button";
import { NotificationsMenu } from "../../Header/NotificationsMenu";

const useStyle = createUseStyles(() => ({
  header: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    background: "#fff",
    padding: "16px",
    paddingTop: "calc(16px + env(safe-area-inset-top))",
    borderBottom: `1px solid ${Color.border.secondary}`,
    gap: "12px",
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
    borderTop: `1px solid ${Color.border.secondary}`,
    marginTop: "auto",
  },
}));

export const MobileSidebar = () => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const classes = useStyle();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const roleKey =
    (user?.role?.name as keyof typeof menuItems) || "unauthorized";
  const rawItems = menuItems[roleKey];
  const itemsToShow =
    isMobile && rawItems
      ? rawItems
          .map((group) => group.filter((item) => item.key !== Paths.AKINDA_AI))
          .filter((group) => group.length > 0)
      : rawItems;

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
            placeholder="Search stocks..."
            onSelect={handleStockSelect}
          />
        </div>
        <Flex gap={8} align="center">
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
            padding: "16px",
            display: "flex",
            flexDirection: "column",
          },
          header: {
            paddingTop: "calc(16px + env(safe-area-inset-top))",
          },
        }}
      >
        <div className={classes.drawerMenu}>
          {menuItems[
            (user?.role?.name as keyof typeof menuItems) || "unauthorized"
          ]?.map((item, index) => (
            <Menu key={item[0]?.key || index} items={item} />
          ))}
        </div>
        {!user && (
          <Flex gap="8px" className={classes.drawerAuthButtons}>
            <Link to={Paths.LOGIN}>
              <Button type="default" style={{ minHeight: 44 }}>
                Login
              </Button>
            </Link>
            <Link to={Paths.SIGN_UP}>
              <Button type="primary" style={{ minHeight: 44 }}>
                Sign up
              </Button>
            </Link>
          </Flex>
        )}
      </Drawer>
    </>
  );
};
