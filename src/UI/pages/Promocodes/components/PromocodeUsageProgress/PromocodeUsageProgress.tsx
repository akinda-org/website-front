import classNames from "classnames";
import styles from "./PromocodeUsageProgress.module.css";

/** At or above this usage percentage (0–100), the bar uses the near-limit color. */
export const USAGE_NEAR_LIMIT_PERCENT = 80;

export type PromocodeUsageProgressVariant = "table" | "detail";

export interface PromocodeUsageProgressProps {
  currentUsage?: number | null;
  usageLimit?: number | null;
  variant?: PromocodeUsageProgressVariant;
  /** Optional extra class for the `used/∞` ratio text (e.g. detail field typography). Avoid muted body styles on list rows. */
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

/** Backend uses `0` (and legacy `null`) for unlimited usage. */
export function isUnlimitedUsageLimit(
  usageLimit: number | null | undefined,
): boolean {
  return usageLimit == null || usageLimit === 0;
}

function hasFinitePositiveUsageLimit(
  usageLimit: number | null | undefined,
): usageLimit is number {
  return typeof usageLimit === "number" && usageLimit > 0;
}

export function PromocodeUsageProgress({
  currentUsage,
  usageLimit,
  variant = "table",
  unlimitedTextClassName,
  className,
}: PromocodeUsageProgressProps) {
  const used = Math.max(0, Number(currentUsage ?? 0));

  if (!hasFinitePositiveUsageLimit(usageLimit)) {
    return (
      <div
        className={classNames(styles.root, className)}
        role="group"
        aria-label={`Usage ${used} of unlimited`}
      >
        <div
          className={classNames(
            styles.track,
            variant === "detail" && styles.trackDetail,
          )}
          aria-hidden
        />
        <span className={classNames(styles.count, unlimitedTextClassName)}>
          {used}/∞
        </span>
      </div>
    );
  }

  const limit = usageLimit;
  const percent = Math.min((used / limit) * 100, 100);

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
