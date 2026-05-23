import type { TFunction } from "i18next";
import { getApiErrorMessage } from "./error.utils";

const AUTH_ERROR_RULES: { match: RegExp; key: string }[] = [
  {
    match: /invalid (login|credentials|email or password|password)/i,
    key: "pages.auth.errors.invalidCredentials",
  },
  {
    match: /email.*already (exists|registered|in use)/i,
    key: "pages.auth.errors.emailAlreadyExists",
  },
  {
    match: /user.*already exists/i,
    key: "pages.auth.errors.emailAlreadyExists",
  },
  {
    match: /email.*not verified/i,
    key: "pages.auth.errors.emailNotVerified",
  },
  {
    match: /account.*locked|locked.*account/i,
    key: "pages.auth.errors.accountLocked",
  },
  {
    match: /user not found/i,
    key: "pages.auth.errors.userNotFound",
  },
  {
    match: /too many (failed )?attempts|rate limit/i,
    key: "pages.auth.errors.tooManyAttempts",
  },
  {
    match: /invalid email/i,
    key: "pages.auth.errors.invalidEmail",
  },
  {
    match: /password.*(weak|requirements|must|at least)/i,
    key: "pages.auth.errors.weakPassword",
  },
];

function matchAuthErrorKey(raw: string): string | undefined {
  const normalized = raw.trim();
  if (!normalized) return undefined;

  return AUTH_ERROR_RULES.find(({ match }) => match.test(normalized))?.key;
}

/** Maps known API auth error text to the active UI locale. */
export function translateAuthApiMessage(
  raw: string | undefined,
  t: TFunction,
  fallbackKey: string,
): string {
  if (!raw?.trim()) return t(fallbackKey);

  const key = matchAuthErrorKey(raw);
  return key ? t(key) : t(fallbackKey);
}

/** Resolves auth API/JS errors to a localized message for toast display. */
export function getTranslatedAuthErrorMessage(
  error: unknown,
  t: TFunction,
  fallbackKey: string,
): string {
  const raw = getApiErrorMessage(error, "");
  return translateAuthApiMessage(raw || undefined, t, fallbackKey);
}
