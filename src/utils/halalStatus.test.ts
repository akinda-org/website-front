import { describe, expect, it } from "vitest";
import { normalizeHalalStatus } from "./halalStatus";

describe("normalizeHalalStatus", () => {
  it("returns unknown for empty/whitespace/nullish input", () => {
    expect(normalizeHalalStatus(undefined)).toBe("unknown");
    expect(normalizeHalalStatus(null)).toBe("unknown");
    expect(normalizeHalalStatus("")).toBe("unknown");
    expect(normalizeHalalStatus("   ")).toBe("unknown");
  });

  it("normalizes case and surrounding whitespace", () => {
    expect(normalizeHalalStatus("Halal")).toBe("halal");
    expect(normalizeHalalStatus("  HALAL  ")).toBe("halal");
  });

  it("treats underscores and spaces as equivalent for not-halal", () => {
    expect(normalizeHalalStatus("not_halal")).toBe("not_halal");
    expect(normalizeHalalStatus("not-halal")).toBe("not_halal");
    expect(normalizeHalalStatus("not halal")).toBe("not_halal");
  });

  it("recognizes doubtful", () => {
    expect(normalizeHalalStatus("doubtful")).toBe("doubtful");
  });

  it("falls back to unknown for unrecognized values", () => {
    expect(normalizeHalalStatus("something-else")).toBe("unknown");
  });
});
