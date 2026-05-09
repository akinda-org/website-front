import classNames from "classnames";
import styles from "./PromocodeUsageProgress.module.css";

/** At or above this usage percentage (0–100), the bar uses the near-limit color. */
export const USAGE_NEAR_LIMIT_PERCENT = 80;

export type PromocodeUsageProgressVariant = "table" | "detail";

export interface PromocodeUsageProgressProps {
  currentUsage?: number | null;
  usageLimit?: number | null;
  variant?: PromocodeUsageProgressVariant;
  /** Applied to the "Unlimited" label (list vs detail typography differ). */
  unlimitedTextClassName?: string;
  className?: string;
}

function fillClassForUsage(
  used: number,
  limit: number,
  percent: number,
): string {
  if (limit <= 0) return styles.fillGreen;
  if (used >= limit || percent >= 100) return styles.fillPurple;

  const lastRedemptionRemaining = used > 0 && used === limit - 1;
  const highPercent = percent >= USAGE_NEAR_LIMIT_PERCENT;
  if (lastRedemptionRemaining || highPercent) return styles.fillOrange;

  return styles.fillGreen;
}

export function PromocodeUsageProgress({
  currentUsage,
  usageLimit,
  variant = "table",
  unlimitedTextClassName,
  className,
}: PromocodeUsageProgressProps) {
  if (usageLimit == null) {
    return (
      <span className={unlimitedTextClassName}>Unlimited</span>
    );
  }

  const used = Math.max(0, Number(currentUsage ?? 0));
  const limit = Math.max(0, usageLimit);
  const percent =
    limit > 0 ? Math.min((used / limit) * 100, 100) : used > 0 ? 100 : 0;

  return (
    <div className={classNames(styles.root, className)}>
      <div
        className={classNames(
          styles.track,
          variant === "detail" && styles.trackDetail,
        )}
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Usage ${used} of ${limit}`}
      >
        <div
          className={classNames(styles.fill, fillClassForUsage(used, limit, percent))}
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className={styles.count}>
        {used}/{limit}
      </span>
    </div>
  );
}
