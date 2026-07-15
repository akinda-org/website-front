import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { NavLink } from "react-router-dom";
import { Tooltip } from "antd";
import { memo } from "react";
import { useTranslation } from "react-i18next";

export interface MenuItem {
  key: string;
  labelKey: string;
  icon?: React.ReactNode;
  external?: boolean;
  href?: () => string;
}

const useStyle = createUseStyles(() => ({
  menu: {
    "&:not(:last-child)": {
      marginBottom: "12px",
      paddingBottom: "12px",
      borderBottom: "1px solid var(--menu-section-border)",
    },
  },
  menuLink: {
    display: "block",
    padding: "8px 12px",
    borderRadius: "6px",
    marginBottom: "2px",
    minHeight: "44px",
    transition: "background-color 0.3s ease, color 0.3s ease",
    color: "var(--menu-link)",
    "&:hover": {
      color: "var(--menu-link-hover)",
      backgroundColor: "var(--menu-link-hover-bg)",
      "& $menuItemIcon svg path": {
        stroke: "var(--menu-link-hover)",
      },
      "& $menuItemIcon img": {
        filter: "brightness(0)",
      },
    },
  },
  menuLinkCollapsed: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 8px",
    minHeight: "44px",
  },
  menuLinkActive: {
    background: "var(--menu-link-active-bg)",
    color: "var(--menu-link-hover)",
    "& $menuItemLabel": {
      fontWeight: 600,
    },
    "& $menuItemIcon svg path": {
      stroke: "var(--menu-link-hover)",
    },
    "& $menuItemIcon img": {
      filter: "brightness(0)",
    },
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  menuItemCollapsed: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  menuItemIcon: {
    marginRight: "10px",
    "& img": {
      filter:
        "invert(72%) sepia(6%) saturate(350%) hue-rotate(182deg) brightness(88%) contrast(85%)",
      transition: "filter 0.3s ease",
    },
  },
  menuItemIconCollapsed: {
    marginRight: "0",
  },
  menuItemLabel: {
    fontSize: "14px",
    fontWeight: 500,
  },
}));

export interface SidebarMenuClickMeta {
  section_position: number;
  section_category: string;
}

export const Menu = memo(
  ({
    items,
    isCollapsed = false,
    onItemClick,
  }: {
    items: MenuItem[];
    isCollapsed?: boolean;
    onItemClick?: (item: MenuItem, meta: SidebarMenuClickMeta) => void;
  }) => {
    const classes = useStyle();
    const { t } = useTranslation();

    return (
      <ul className={classes.menu}>
        {items.map((item, index) => {
          const label = t(item.labelKey);
          const clickMeta: SidebarMenuClickMeta = {
            section_position: index + 1,
            section_category: items[0]?.labelKey ?? "unknown",
          };
          const handleItemClick = () => {
            onItemClick?.(item, clickMeta);
          };
          const menuContent = (
            <li
              key={item.key}
              className={classNames(classes.menuItem, {
                [classes.menuItemCollapsed]: isCollapsed,
              })}
            >
              <div
                className={classNames(classes.menuItemIcon, {
                  [classes.menuItemIconCollapsed]: isCollapsed,
                })}
              >
                {item.icon}
              </div>
              {!isCollapsed && (
                <div className={classes.menuItemLabel}>{label}</div>
              )}
            </li>
          );

          if (item.external && item.href) {
            return (
              <a
                key={item.key}
                href={item.href()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleItemClick}
                className={
                  isCollapsed ? classes.menuLinkCollapsed : classes.menuLink
                }
              >
                {isCollapsed ? (
                  <Tooltip title={label} placement="right">
                    {menuContent}
                  </Tooltip>
                ) : (
                  menuContent
                )}
              </a>
            );
          }

          return (
            <NavLink
              to={item.key}
              key={item.key}
              onClick={handleItemClick}
              className={({ isActive }) =>
                classNames(
                  isCollapsed ? classes.menuLinkCollapsed : classes.menuLink,
                  {
                    [classes.menuLinkActive]: isActive,
                  },
                )
              }
            >
              {isCollapsed ? (
                <Tooltip title={label} placement="right">
                  {menuContent}
                </Tooltip>
              ) : (
                menuContent
              )}
            </NavLink>
          );
        })}
      </ul>
    );
  },
);
