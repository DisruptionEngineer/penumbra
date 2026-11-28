import { describe, expect, it } from "vitest";
import { isSunlit, sunlitSeries, toSatrec } from "./orbit";
import snapshot from "../../data/starlink-snapshot.json";

const sat = toSatrec(snapshot.satellites[0]);
const start = Date.UTC(2026, 10, 27, 0, 0, 0);

describe("eclipse detection", () => {
  it("returns a boolean for a valid TLE epoch", () => {
    const v = isSunlit(sat, new Date(start));
    expect(typeof v).toBe("boolean");
  });

  it("finds both lit and eclipsed samples over one orbit (~95 min)", () => {
    const series = sunlitSeries(sat, start, 60, 120);
    expect(series.some((x) => x)).toBe(true);
    expect(series.some((x) => !x)).toBe(true);
  });

  it("produces eclipse intervals of roughly 20 to 40 minutes per orbit", () => {
    const series = sunlitSeries(sat, start, 30, 400);
    let longest = 0;
    let run = 0;
    for (const lit of series) {
      run = lit ? 0 : run + 1;
      longest = Math.max(longest, run);
    }
    // 30 s steps: longest eclipse run in minutes = longest * 0.5.
    const minutes = longest * 0.5;
    expect(minutes).toBeGreaterThan(15);
    expect(minutes).toBeLessThan(45);
  });
});
