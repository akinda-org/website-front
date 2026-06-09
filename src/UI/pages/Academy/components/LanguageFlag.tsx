import { useTranslation } from "react-i18next";
import type { CourseLanguage } from "../academyData";
import styles from "./LanguageFlag.module.css";

interface LanguageFlagProps {
  language: CourseLanguage;
}

const UkFlag = () => (
  <svg viewBox="0 0 60 30" className={styles.flag} aria-hidden>
    <clipPath id="uk-rounded">
      <rect width="60" height="30" rx="3" />
    </clipPath>
    <g clipPath="url(#uk-rounded)">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </g>
  </svg>
);

const UzFlag = () => (
  <svg viewBox="0 0 60 30" className={styles.flag} aria-hidden>
    <clipPath id="uz-rounded">
      <rect width="60" height="30" rx="3" />
    </clipPath>
    <g clipPath="url(#uz-rounded)">
      <rect width="60" height="30" fill="#fff" />
      <rect width="60" height="9.5" y="0" fill="#0099B5" />
      <rect width="60" height="9.5" y="20.5" fill="#1EB53A" />
      <rect width="60" height="1" y="9.5" fill="#CE1126" />
      <rect width="60" height="1" y="19.5" fill="#CE1126" />
      <circle cx="11" cy="5" r="3" fill="#fff" />
      <circle cx="12.6" cy="5" r="3" fill="#0099B5" />
    </g>
  </svg>
);

const languageLabelKeys: Record<CourseLanguage, string> = {
  English: "pages.academy.languages.english",
  Uzbek: "pages.academy.languages.uzbek",
};

export function LanguageFlag({ language }: LanguageFlagProps) {
  const { t } = useTranslation();

  return (
    <span className={styles.wrapper}>
      {language === "Uzbek" ? <UzFlag /> : <UkFlag />}
      <span className={styles.label}>{t(languageLabelKeys[language])}</span>
    </span>
  );
}
