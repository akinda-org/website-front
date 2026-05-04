import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Switch, Tooltip, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { createUseStyles } from "react-jss";
import { useTheme } from "../../../../theme/ThemeContext";

const useStyles = createUseStyles({
  row: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  rowExpanded: {
    justifyContent: "space-between",
  },
  rowCollapsed: {
    justifyContent: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: 500,
    color: "var(--app-text-heading) !important",
    flexShrink: 0,
  },
  switch: {
    flexShrink: 0,
  },
});

export type ThemeToggleProps = {
  /** Narrow sidebar: only the switch, centered */
  collapsed?: boolean;
};

export function ThemeToggle({ collapsed = false }: ThemeToggleProps) {
  const { t } = useTranslation();
  const { mode, setMode } = useTheme();
  const classes = useStyles();
  const isDark = mode === "dark";

  const tooltip = isDark
    ? t("layout.themeSwitchToLight")
    : t("layout.themeSwitchToDark");

  return (
    <div
      className={`${classes.row} ${collapsed ? classes.rowCollapsed : classes.rowExpanded}`}
    >
      {!collapsed && (
        <Typography.Text className={classes.label}>
          {t("layout.themeAppearance")}
        </Typography.Text>
      )}
      <Tooltip title={tooltip} placement="top">
        <Switch
          className={classes.switch}
          size="small"
          checked={isDark}
          onChange={(checked) => setMode(checked ? "dark" : "light")}
          checkedChildren={<MoonOutlined />}
          unCheckedChildren={<SunOutlined />}
          aria-label={tooltip}
        />
      </Tooltip>
    </div>
  );
}
