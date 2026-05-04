/** Normalize API `halal_status` for copy + FAQ (aligned with RecommendCard tag logic). */

export type NormalizedHalalStatus = "halal" | "doubtful" | "not_halal" | "unknown";

export function normalizeHalalStatus(raw?: string | null): NormalizedHalalStatus {
  if (!raw?.trim()) return "unknown";
  const s = raw.toLowerCase().trim().replace(/_/g, "-");
  if (s === "halal") return "halal";
  if (s === "doubtful") return "doubtful";
  /* After underscore→hyphen, API `not_halal` becomes `not-halal` */
  if (s === "not-halal" || s === "not halal") return "not_halal";
  return "unknown";
}
