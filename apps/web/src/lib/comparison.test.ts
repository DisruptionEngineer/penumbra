import { describe, expect, it } from "vitest";
import snapshot from "../../data/starlink-snapshot.json";
import { runComparison, type ComparisonConfig } from "./comparison";

const cfg: ComparisonConfig = {
  startMs: Date.UTC(2026, 10, 27, 0, 0, 0),
  stepSec: 60,
  hours: 6,
  jobCount: 40,
  jobWorkSteps: 10,
  jobWindowSteps: 60,
  power: { stepSec: 60, computeW: 400, solarW: 500, batteryCapWh: 200, batteryInitWh: 100 },
};

describe("runComparison", () => {
  it("sunlit policy draws no more battery energy than naive", () => {
    const out = runComparison(snapshot.satellites, cfg);
    expect(out.sunlit.batteryDrawnWh).toBeLessThanOrEqual(out.naive.batteryDrawnWh);
  });

  it("accounts for every job exactly once", () => {
    const out = runComparison(snapshot.satellites, cfg);
    expect(out.sunlit.completed + out.sunlit.missed).toBe(cfg.jobCount);
    expect(out.naive.completed + out.naive.missed).toBe(cfg.jobCount);
  });
});
