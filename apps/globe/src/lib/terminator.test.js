import { describe, expect, it } from "vitest";
import { terminatorRing } from "./terminator.js";

describe("terminatorRing", () => {
  it("returns one point per longitude step within [-90, 90] latitude", () => {
    const ring = terminatorRing(new Date("2026-06-21T12:00:00Z"), 36);
    expect(ring).toHaveLength(37);
    for (const [, lat] of ring) {
      expect(lat).toBeGreaterThanOrEqual(-90);
      expect(lat).toBeLessThanOrEqual(90);
    }
  });

  it("crosses the equator near the equinox", () => {
    const ring = terminatorRing(new Date("2026-03-20T12:00:00Z"), 360);
    const crossings = ring.filter(([, lat]) => Math.abs(lat) < 2);
    expect(crossings.length).toBeGreaterThan(0);
  });
});
