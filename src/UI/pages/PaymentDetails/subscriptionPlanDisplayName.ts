import type { TFunction } from "i18next";

/** Build i18n key from API plan name: "Investor" → `investor`, "Pro Plan" → `pro_plan`. */
function planNameToKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function translateSubscriptionPlanDisplayName(
  name: string,
  t: TFunction,
): string {
  const slug = planNameToKey(name);
  if (!slug) return name;
  return String(
    t(`pages.subscriptions.planNames.${slug}`, { defaultValue: name }),
  );
}
