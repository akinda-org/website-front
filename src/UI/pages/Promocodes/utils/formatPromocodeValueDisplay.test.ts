import { describe, expect, it } from "vitest";
import {
  formatPromocodeDurationPart,
  formatPromocodeValueDisplay,
} from "./formatPromocodeValueDisplay";

describe("formatPromocodeDurationPart", () => {
  it("pluralizes cycles correctly", () => {
    expect(formatPromocodeDurationPart(1)).toBe("1 cycle");
    expect(formatPromocodeDurationPart(3)).toBe("3 cycles");
  });

  it("pluralizes months correctly", () => {
    expect(formatPromocodeDurationPart(1, "month")).toBe("1 month");
    expect(formatPromocodeDurationPart(3, "month")).toBe("3 months");
  });

  it("clamps negative/fractional values down to a non-negative integer", () => {
    expect(formatPromocodeDurationPart(-5)).toBe("0 cycles");
    expect(formatPromocodeDurationPart(2.9)).toBe("2 cycles");
  });
});

describe("formatPromocodeValueDisplay", () => {
  it("formats percent discounts", () => {
    expect(formatPromocodeValueDisplay("percent_discount", 20, 3)).toBe(
      "-20% for 3 cycles",
    );
  });

  it("formats fixed discounts with a dollar sign", () => {
    expect(formatPromocodeValueDisplay("fixed_discount", 10, 1)).toBe(
      "-10$ for 1 cycle",
    );
  });

  it("respects the month duration unit", () => {
    expect(
      formatPromocodeValueDisplay("percent_discount", 50, 1, {
        durationUnit: "month",
      }),
    ).toBe("-50% for 1 month");
  });

  it("falls back to a generic format for unknown types", () => {
    expect(formatPromocodeValueDisplay("mystery_type", 5, 2)).toBe(
      "-5 for 2 cycles",
    );
  });
});
