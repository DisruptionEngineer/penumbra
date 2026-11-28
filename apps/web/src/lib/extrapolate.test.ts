import { describe, expect, it } from "vitest";
import { DEFAULT_POWER, projectMetrics, type PowerAssumptions } from "./extrapolate";
import type { Shell } from "./synthetic-shell";

const SHELLS: Shell[] = [
  { incDeg: 53, altMeanKm: 550, altStdKm: 5, count: 3, weight: 0.75 },
  { incDeg: 97.6, altMeanKm: 560, altStdKm: 5, count: 1, weight: 0.25 },
];
const EQUINOX = 0;

describe("projectMetrics", () => {
  it("keeps sunlit and eclipse fractions summing to 1", () => {
    const m = projectMetrics(SHELLS, 1000, EQUINOX, DEFAULT_POWER);
    expect(m.sunlitFraction + m.eclipseFraction).toBeCloseTo(1, 12);
  });

  it("scales linearly in N", () => {
    const a = projectMetrics(SHELLS, 1000, EQUINOX, DEFAULT_POWER);
    const b = projectMetrics(SHELLS, 1_000_000, EQUINOX, DEFAULT_POWER);
    expect(b.litSatellites / a.litSatellites).toBeCloseTo(1000, 6);
    expect(b.solarComputeMw / a.solarComputeMw).toBeCloseTo(1000, 6);
    expect(b.naiveBatteryDrawMw / a.naiveBatteryDrawMw).toBeCloseTo(1000, 6);
  });

  it("uses min(solar, compute) for the usable compute per lit satellite", () => {
    const power: PowerAssumptions = { solarKwPerSat: 0.3, computeKwPerSat: 0.5, batteryKwhPerSat: 0.5 };
    const m = projectMetrics(SHELLS, 1000, EQUINOX, power);
    expect(m.solarComputeMw).toBeCloseTo((m.litSatellites * 0.3) / 1000, 9);
  });

  it("makes the battery-only draw equal N * computeKw", () => {
    const m = projectMetrics(SHELLS, 2000, EQUINOX, DEFAULT_POWER);
    expect(m.naiveBatteryDrawMw).toBeCloseTo((2000 * DEFAULT_POWER.computeKwPerSat) / 1000, 12);
  });

  it("stalls every satellite when the battery is empty", () => {
    const m = projectMetrics(SHELLS, 500, EQUINOX, { ...DEFAULT_POWER, batteryKwhPerSat: 0 });
    expect(m.stalledFraction).toBeCloseTo(1, 12);
    expect(m.stalledSatellites).toBe(500);
  });

  it("rejects a negative or non-integer N", () => {
    expect(() => projectMetrics(SHELLS, -1, EQUINOX, DEFAULT_POWER)).toThrow(RangeError);
    expect(() => projectMetrics(SHELLS, 1.5, EQUINOX, DEFAULT_POWER)).toThrow(RangeError);
  });
});
