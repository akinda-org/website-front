import { ConfigProvider, theme as antdTheme } from "antd";
import enUS from "antd/locale/en_US";
import ruRU from "antd/locale/ru_RU";
import uzUZ from "antd/locale/uz_UZ";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import "dayjs/locale/uz-latn";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../theme/ThemeContext";

const antdLocales = {
  en: enUS,
  uz: uzUZ,
  ru: ruRU,
} as const;

function normalizeLang(code: string | undefined): keyof typeof antdLocales {
  const base = code?.split("-")[0]?.toLowerCase() ?? "en";
  if (base === "uz" || base === "ru") return base;
  return "en";
}

export function I18nAntdProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation();
  const { mode } = useTheme();
  const lang = normalizeLang(i18n.language);
  const antdLocale = antdLocales[lang];

  useEffect(() => {
    const dayjsLocale = lang === "ru" ? "ru" : lang === "uz" ? "uz-latn" : "en";
    void dayjs.locale(dayjsLocale);
    if (typeof document !== "undefined") {
      document.documentElement.lang =
        lang === "ru" ? "ru" : lang === "uz" ? "uz" : "en";
    }
  }, [lang]);

  const isDark = mode === "dark";

  return (
    <ConfigProvider
      locale={antdLocale}
      theme={{
        algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: isDark ? "#b692f6" : "#7F56D9",
          borderRadius: 8,
          ...(isDark
            ? {
                colorText: "#fafafa",
                colorTextSecondary: "#e8e8ed",
                colorTextTertiary: "#d0d0d8",
                colorTextQuaternary: "#a8a8b4",
                colorBgContainer: "#1a1d24",
                colorBgElevated: "#1f232c",
                colorBgLayout: "#0c0e12",
                colorBgSpotlight: "#252830",
                colorBorder: "#3d4450",
                colorBorderSecondary: "#2f3540",
                colorSplit: "#2f3540",
                colorLink: "#c4b5fd",
                colorLinkHover: "#ddd6fe",
                colorFillSecondary: "#2a303c",
                colorFillTertiary: "#252830",
                colorFillQuaternary: "#1f232c",
              }
            : {}),
        },
        components: isDark
          ? {
              Table: {
                colorTextHeading: "#ffffff",
                colorText: "#ffffff",
                borderColor: "#3d4450",
                headerBg: "#1f232c",
                headerColor: "#ffffff",
                rowHoverBg: "#252830",
              },
              Card: {
                colorTextHeading: "#ffffff",
                colorText: "#fafafa",
              },
              Modal: {
                contentBg: "#1a1d24",
                headerBg: "#1a1d24",
                titleColor: "#fafafa",
                colorText: "#fafafa",
              },
              Drawer: {
                colorBgElevated: "#1a1d24",
                colorText: "#fafafa",
              },
              Input: {
                colorText: "#fafafa",
                colorBgContainer: "#1f232c",
                activeBorderColor: "#8b5cf6",
                hoverBorderColor: "#6d28d9",
              },
              Select: {
                colorText: "#fafafa",
                colorBgContainer: "#1f232c",
                optionSelectedBg: "#2e3440",
              },
              Form: {
                labelColor: "#e4e4e9",
              },
              Tabs: {
                itemColor: "#c8c8d0",
                itemSelectedColor: "#fafafa",
                inkBarColor: "#b692f6",
              },
              Collapse: {
                colorTextHeading: "#fafafa",
                colorBorder: "#3d4450",
              },
              Pagination: {
                itemActiveBg: "#2e3440",
                colorBgContainer: "#1a1d24",
                colorText: "#ffffff",
                itemInputBg: "#1f232c",
                colorPrimary: "#b692f6",
              },
              Breadcrumb: {
                itemColor: "#c8c8d0",
                lastItemColor: "#fafafa",
                linkColor: "#c4b5fd",
                linkHoverColor: "#ddd6fe",
              },
              Dropdown: {
                colorText: "#fafafa",
                colorBgElevated: "#1f232c",
              },
              Popover: {
                colorText: "#fafafa",
                colorBgElevated: "#1f232c",
              },
              Notification: {
                colorText: "#fafafa",
                colorTextHeading: "#ffffff",
              },
              Menu: {
                itemColor: "#d4d4dc",
                itemSelectedColor: "#fafafa",
                itemHoverColor: "#ffffff",
                itemHoverBg: "#2a303c",
                itemSelectedBg: "#2e3440",
              },
              Tooltip: {
                colorTextLightSolid: "#0c0e12",
              },
              DatePicker: {
                colorText: "#fafafa",
                colorBgContainer: "#1f232c",
              },
              Segmented: {
                itemSelectedBg: "#2e3440",
                itemHoverColor: "#fafafa",
              },
            }
          : undefined,
      }}
    >
      {children}
    </ConfigProvider>
  );
}
