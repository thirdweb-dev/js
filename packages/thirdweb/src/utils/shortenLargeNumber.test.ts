import { describe, expect, it } from "vitest";
import { shortenLargeNumber } from "./shortenLargeNumber.js";

describe("shortenLargeNumber", () => {
  it("should not affect number below 999", () => {
    expect(shortenLargeNumber(999)).toBe("999");
  });
  it("should toLocaleString number below 10000", () => {
    expect(shortenLargeNumber(1000)).toBe("1,000");
    expect(shortenLargeNumber(9999)).toBe("9,999");
  });
  it("should shorten the number to `k`", () => {
    expect(shortenLargeNumber(10000)).toBe("10k");
  });
  it("should shorten the number to `M`", () => {
    expect(shortenLargeNumber(1_000_000)).toBe("1M");
  });
  it("should shorten the number to `B`", () => {
    expect(shortenLargeNumber(1_000_000_000)).toBe("1B");
  });
  it("should shorten the number to `k`", () => {
    expect(shortenLargeNumber(11100)).toBe("11.1k");
  });
  it("should shorten the number to `M`", () => {
    expect(shortenLargeNumber(1_100_000)).toBe("1.1M");
  });
  it("should shorten the number to `B`", () => {
    expect(shortenLargeNumber(1_100_000_001)).toBe("1.1B");
  });
  it("should move to the next unit when rounding reaches 1000", () => {
    expect(shortenLargeNumber(999_950)).toBe("1M");
    expect(shortenLargeNumber(999_999)).toBe("1M");
    expect(shortenLargeNumber(999_950_000)).toBe("1B");
    expect(shortenLargeNumber(999_999_999)).toBe("1B");
  });
  it("should stay in the current unit when rounding stays below 1000", () => {
    expect(shortenLargeNumber(999_940)).toBe("999.9k");
    expect(shortenLargeNumber(999_940_000)).toBe("999.9M");
  });
  it("should keep the `B` suffix above 1000B", () => {
    expect(shortenLargeNumber(1_234_500_000_000)).toBe("1234.5B");
  });
});
