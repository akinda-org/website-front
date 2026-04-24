import type { ReactNode } from "react";
import { UserOutlined } from "@ant-design/icons";
import { Avatar, Divider, Flex, Popover } from "antd";
import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../../../api/auth/AuthProvider";
import { LogoutIcon } from "../../../../assets/icons";
import { MenuItems } from "./links";
import { Link } from "react-router-dom";
import { Button } from "../../../components/CustomAntdComponents/Button";
import { Paths } from "../../../../router/paths";

type MenuItem = {
  icon: ReactNode;
  labelKey: string;
  path: string;
};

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
    color: "var(--app-text-heading)",
    "&:not(:last-child)": {
      marginBottom: "2px",
    },
    "&:hover": {
      background: "var(--app-surface-muted)",
    },
    "& svg": {
      color: "var(--app-text-heading)",
    },
  },
  activeMenuItem: {
    background: "var(--app-surface-muted)",
  },
  label: {
    color: "inherit",
    fontWeight: 600,
  },
  divider: {
    margin: "10px 0px !important",
    borderColor: "var(--app-border) !important",
  },
});

const ProgileMenuContent = () => {
  const { t } = useTranslation();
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
                  <div className={classes.label}>{t(link.labelKey)}</div>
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
                  <div className={classes.label}>{t(link.labelKey)}</div>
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
            <div className={classes.label}>{t("layout.profileMenu.signOut")}</div>
          </Flex>
        </a>
      ) : (
        <Flex gap={"8px"}>
          <Link to={Paths.LOGIN}>
            <Button style={{ width: "100%" }} type="default">
              {t("layout.login")}
            </Button>
          </Link>
          <Link to={Paths.SIGN_UP}>
            <Button type="primary">{t("layout.signUp")}</Button>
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
