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
}));

export const MobileSidebar = () => {
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const classes = useStyle();
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const roleKey = (user?.role?.name as keyof typeof menuItems) || "unauthorized";
  const rawItems = menuItems[roleKey];
  const itemsToShow = isMobile && rawItems
    ? rawItems
        .map((group) => group.filter((item) => item.key !== Paths.AKINDA_AI))
        .filter((group) => group.length > 0)
    : rawItems;

  const handleStockSelect = (symbol: string) => {
    navigate(PathGenerators.SYMBOL(symbol));
  };

  // Close drawer when route changes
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
            style={{ width: 38, height: 38 }}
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
      >
        {itemsToShow?.map((item, index) => (
          <Menu key={item[0]?.key || index} items={item} />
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
  );
};
