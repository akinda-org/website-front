import { UserOutlined } from "@ant-design/icons";
import { Avatar, Divider, Flex, Popover } from "antd";
import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { NavLink } from "react-router-dom";
import { Color } from "../../../../assets/colors";

import { useAuth } from "../../../../api/auth/AuthProvider";
import { LogoutIcon } from "../../../../assets/icons";
import type {
  PersonalInfoMenuItem,
  MySubscriptionMenuItem,
  NotificationSettingsMenuItem,
  MyTicketsMenuItem,
  MyCoursesMenuItem,
  MyPortfolioMenuItem,
  MyCardsMenuItem,
} from "./links";
import { MenuItems } from "./links";
import { Link } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Paths } from "../../../../router/paths";

type MenuItem =
  | typeof PersonalInfoMenuItem
  | typeof MySubscriptionMenuItem
  | typeof NotificationSettingsMenuItem
  | typeof MyTicketsMenuItem
  | typeof MyCoursesMenuItem
  | typeof MyPortfolioMenuItem
  | typeof MyCardsMenuItem;

const useStyles = createUseStyles({
  myPopover: {},
  avatar: {
    cursor: "pointer",
    width: "40px",
    height: "40px",
  },
  menuItem: {
    display: "block",
    padding: "8px",
    minWidth: "244px",
    transition: "0.2s",
    borderRadius: "8px",
    "&:not(:last-child)": {
      marginBottom: "2px",
    },
  },
  activeMenuItem: {
    background: "#f5f5f5",
  },
  label: {
    color: Color.text.secondary[700],
    fontWeight: 600,
  },
  divider: {
    margin: "10px 0px !important",
  },
});

const ProgileMenuContent = () => {
  const { logout, user } = useAuth();
  const classes = useStyles();

  const roleKey = (user?.role?.name as keyof typeof MenuItems) || "user";
  const menuGroup = MenuItems[roleKey] || MenuItems.user;
  const links = Object.values(menuGroup) as MenuItem[];

  return (
    <div>
      {user && (
        <>
          {links.slice(0, 4).map((link) => {
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  classNames(classes["menuItem"], {
                    [classes.activeMenuItem]: isActive,
                  })
                }
              >
                <Flex align="center" gap={8}>
                  {link.icon}
                  <div className={classes.label}>{link.label}</div>
                </Flex>
              </NavLink>
            );
          })}
          <Divider className={classes.divider} />
          {links.slice(4).map((link) => {
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  classNames(classes["menuItem"], {
                    [classes.activeMenuItem]: isActive,
                  })
                }
              >
                <Flex align="center" gap={8}>
                  {link.icon}
                  <div className={classes.label}>{link.label}</div>
                </Flex>
              </NavLink>
            );
          })}
        </>
      )}
      {user ? (
        <a className={classes.menuItem} onClick={logout}>
          <Flex align="center" gap={8}>
            <LogoutIcon />
            <div className={classes.label}>Sign out</div>
          </Flex>
        </a>
      ) : (
        <Flex gap={"8px"}>
          <Link to={Paths.LOGIN}>
            <Button style={{ width: "100%" }} type="default">
              Login
            </Button>
          </Link>
          <Link to={Paths.SIGN_UP}>
            <Button type="primary">Sign up</Button>
          </Link>
        </Flex>
      )}
    </div>
  );
};

export const ProfileMenu = () => {
  const { user } = useAuth();

  const classes = useStyles();

  return (
    <Popover
      className={classes.myPopover}
      content={ProgileMenuContent}
      trigger="click"
      placement="bottomLeft"
    >
      {user?.user?.image ? (
        <Avatar src={user?.user?.image} className={classes.avatar} />
      ) : (
        <Avatar icon={<UserOutlined />} className={classes.avatar} />
      )}
    </Popover>
  );
};
