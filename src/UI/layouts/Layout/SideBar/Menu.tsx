import classNames from "classnames";
import { createUseStyles } from "react-jss";
import { NavLink } from "react-router-dom";
import { Tooltip } from "antd";
import { memo } from "react";
import { Color } from "../../../../assets/colors";

export interface MenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  /** External link - opens in new tab instead of routing */
  external?: boolean;
  href?: string | (() => string);
}

const useStyle = createUseStyles(() => ({
  menu: {
    "&:not(:last-child)": {
      marginBottom: "12px",
      paddingBottom: "12px",
      borderBottom: `1px solid ${Color.border.secondary}`,
    },
  },
  menuLink: {
    display: "block",
    padding: "8px 12px",
    borderRadius: "6px",
    marginBottom: "2px",
<<<<<<< HEAD
    transition: "background-color 0.3s ease, color 0.3s ease",
=======
    transition: "background-color 0.3s ease",
>>>>>>> 675c954d6 (feat: add logoURL field to FinancialAnalyticsCompanyProfile interface)
    color: Color.text.quaternary["500"],
    "&:hover": {
      color: Color.text.secondary["700"],
      backgroundColor: "#F5F5F5",
<<<<<<< HEAD
      "& $menuItemIcon svg path": {
        stroke: Color.text.secondary["700"],
      },
=======
>>>>>>> 675c954d6 (feat: add logoURL field to FinancialAnalyticsCompanyProfile interface)
    },
  },
  menuLinkCollapsed: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "11px 8px",
  },
  menuLinkActive: {
    background: "#F5F5F5",
    color: Color.text.secondary["700"],
    "& $menuItemLabel": {
      fontWeight: 600,
    },
<<<<<<< HEAD
    "& $menuItemIcon svg path": {
      stroke: Color.text.secondary["700"],
    },
=======
>>>>>>> 675c954d6 (feat: add logoURL field to FinancialAnalyticsCompanyProfile interface)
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
  },
  menuItemIconCollapsed: {
    marginRight: "0",
  },
  menuItemLabel: {
    fontSize: "14px",
    fontWeight: 500,
  },
}));

export const Menu = memo(
  ({
    items,
    isCollapsed = false,
  }: {
    items: MenuItem[];
    isCollapsed?: boolean;
  }) => {
    const classes = useStyle();

    return (
      <ul className={classes.menu}>
        {items.map((item) => {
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
                <div className={classes.menuItemLabel}>{item.label}</div>
              )}
            </li>
          );

          if (item.external && item.href) {
            const url = typeof item.href === "function" ? item.href() : item.href;
            return (
              <a
                key={item.key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={classNames(
                  isCollapsed ? classes.menuLinkCollapsed : classes.menuLink
                )}
              >
                {isCollapsed ? (
                  <Tooltip title={item.label} placement="right">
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
              className={({ isActive }) =>
                classNames(
                  isCollapsed ? classes.menuLinkCollapsed : classes.menuLink,
                  {
                    [classes.menuLinkActive]: isActive,
                  }
                )
              }
            >
              {isCollapsed ? (
                <Tooltip title={item.label} placement="right">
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
  }
);
