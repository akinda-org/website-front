/** Halal Rating scale 1–10 (API `halal_rating`). */

export type HalalRatingBand = "low" | "mid" | "high";

export function clampHalalRating(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(10, Math.round(value)));
}

/** 1–3 low · 4–6 mid · 7–10 high */
export function getHalalRatingBand(value: number): HalalRatingBand {
  const r = clampHalalRating(value);
  if (r <= 3) return "low";
  if (r <= 6) return "mid";
  return "high";
}
