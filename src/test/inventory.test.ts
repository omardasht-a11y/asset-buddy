import { describe, expect, it } from "vitest";
import { isLowStock } from "@/lib/inventory";

describe("spare-parts stock alerts", () => {
  it("flags stock at or below the minimum level", () => {
    expect(isLowStock(3, 3)).toBe(true);
    expect(isLowStock(2, 3)).toBe(true);
  });

  it("does not flag stock above the minimum level", () => {
    expect(isLowStock(4, 3)).toBe(false);
  });
});