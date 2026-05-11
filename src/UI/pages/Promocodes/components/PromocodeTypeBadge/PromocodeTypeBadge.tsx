import styles from "./PromocodeTypeBadge.module.css";

const TYPE_BADGE_MAP: Record<string, { label: string; className: string }> = {
  free_plan: { label: "Free Plan", className: styles.badgeFreePlan },
  fixed_discount: { label: "Discount", className: styles.badgeFixedDiscount },
  percent_discount: {
    label: "% Discount",
    className: styles.badgePercentDiscount,
  },
};

export function PromocodeTypeBadge({ type }: { type: string }) {
  const entry = TYPE_BADGE_MAP[type] ?? {
    label: type,
    className: styles.badgeFallback,
  };
  return <span className={entry.className}>{entry.label}</span>;
}
