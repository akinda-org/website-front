import { Select } from "antd";
import { useTranslation } from "react-i18next";

const OPTIONS: { value: string; label: string; title: string; flag: string }[] = [
  { value: "en", label: "English", title: "English", flag: "/flags/us.svg" },
  { value: "ru", label: "Russian", title: "Russian", flag: "/flags/ru.svg" },
  { value: "uz", label: "Uzbek", title: "Uzbek", flag: "/flags/uz.svg" },
];

function normalizeLang(code: string | undefined): string {
  const base = code?.split("-")[0]?.toLowerCase() ?? "en";
  return OPTIONS.some((o) => o.value === base) ? base : "en";
}

function Flag({ src, alt }: { src: string; alt: string }) {
  return (
    <img
      src={src}
      alt={alt}
      width={20}
      height={14}
      style={{ display: "block", borderRadius: 2, objectFit: "cover" }}
    />
  );
}

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const value = normalizeLang(i18n.language);

  return (
    <Select
      size="small"
      value={value}
      optionLabelProp="label"
      options={OPTIONS.map((opt) => ({
        value: opt.value,
        label: <Flag src={opt.flag} alt={opt.label} />,
        title: opt.title,
      }))}
      onChange={(v) => {
        void i18n.changeLanguage(v);
      }}
      aria-label={t("pages.language.ariaLabel")}
      style={{ width: 56 }}
    />
  );
}
