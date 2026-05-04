import { useTranslation } from "react-i18next";

import cookieEn from "../content/legal/cookie.json";
import privacyEn from "../content/legal/privacy.json";
import riskEn from "../content/legal/riskDisclosure.json";
import termsEn from "../content/legal/terms.json";

import cookieRu from "../locales/ru/legal/cookie.json";
import privacyRu from "../locales/ru/legal/privacy.json";
import riskRu from "../locales/ru/legal/riskDisclosure.json";
import termsRu from "../locales/ru/legal/terms.json";

import cookieUz from "../locales/uz/legal/cookie.json";
import privacyUz from "../locales/uz/legal/privacy.json";
import riskUz from "../locales/uz/legal/riskDisclosure.json";
import termsUz from "../locales/uz/legal/terms.json";

function baseLang(lang: string | undefined): "en" | "ru" | "uz" {
  const b = (lang ?? "en").split("-")[0];
  if (b === "ru") return "ru";
  if (b === "uz") return "uz";
  return "en";
}

function pick<T>(en: T, ru: T, uz: T, lang: "en" | "ru" | "uz"): T {
  if (lang === "ru") return ru;
  if (lang === "uz") return uz;
  return en;
}

/** Privacy page: privacy + cookie (same order as original PrivacyPolicy). */
export function usePrivacyCookieParagraphs(): string[] {
  const { i18n } = useTranslation();
  const lang = baseLang(i18n.language);
  const p = pick(privacyEn, privacyRu, privacyUz, lang);
  const c = pick(cookieEn, cookieRu, cookieUz, lang);
  return [...p, ...c] as string[];
}

export function useTermsParagraphs(): string[] {
  const { i18n } = useTranslation();
  const lang = baseLang(i18n.language);
  return pick(termsEn, termsRu, termsUz, lang) as string[];
}

export function useRiskDisclosureParagraphs(): string[] {
  const { i18n } = useTranslation();
  const lang = baseLang(i18n.language);
  return pick(riskEn, riskRu, riskUz, lang) as string[];
}
