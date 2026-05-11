import { ConfigProvider, theme as antdTheme } from "antd";
import enUS from "antd/locale/en_US";
import ruRU from "antd/locale/ru_RU";
import uzUZ from "antd/locale/uz_UZ";
import dayjs from "dayjs";
import "dayjs/locale/ru";
import "dayjs/locale/uz-latn";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";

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

  return (
    <ConfigProvider
      locale={antdLocale}
      theme={{
        algorithm: antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#7F56D9",
          borderRadius: 8,
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
