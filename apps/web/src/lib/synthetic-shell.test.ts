import { describe, expect, it } from "vitest";
import snapshot from "../../data/starlink-snapshot.json";
import {
  altitudeKm,
  eclipseFractionCircular,
  fitShells,
  generateSynthetic,
  mulberry32,
  RE_KM,
  sunlitSeriesSynthetic,
  MIN_ALT_KM,
  MAX_ALT_KM,
} from "./synthetic-shell";
import { DEFAULT_POWER, periodSeconds, projectMetrics, shellEclipseFraction } from "./extrapolate";

const tles = snapshot.satellites;
const shells = fitShells(tles);

describe("seeded shell generator", () => {
  it("is deterministic for the same seed", () => {
    const a = generateSynthetic(shells, 1000, 42);
    const b = generateSynthetic(shells, 1000, 42);
    expect(Array.from(a.altKm)).toEqual(Array.from(b.altKm));
    expect(Array.from(a.raanRad)).toEqual(Array.from(b.raanRad));
    expect(Array.from(a.phaseRad)).toEqual(Array.from(b.phaseRad));
  });

  it("differs for a different seed", () => {
    const a = generateSynthetic(shells, 1000, 1);
    const b = generateSynthetic(shells, 1000, 2);
    expect(Array.from(a.raanRad)).not.toEqual(Array.from(b.raanRad));
  });

  it("keeps altitudes inside the physical clamp and uses typed arrays", () => {
    const s = generateSynthetic(shells, 5000, 7);
    expect(s.altKm).toBeInstanceOf(Float32Array);
    for (const alt of s.altKm) {
      expect(alt).toBeGreaterThanOrEqual(MIN_ALT_KM);
      expect(alt).toBeLessThanOrEqual(MAX_ALT_KM);
    }
  });

  it("mulberry32 is uniform in [0,1) and reproducible", () => {
    const r = mulberry32(123);
    const xs = Array.from({ length: 2000 }, () => r());
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
    const mean = xs.reduce((s, x) => s + x, 0) / xs.length;
    expect(mean).toBeGreaterThan(0.45);
    expect(mean).toBeLessThan(0.55);
    expect(mulberry32(123)()).toBe(xs[0]);
  });

  it("fits shell weights that sum to 1 and cover every real satellite", () => {
    const total = shells.reduce((s, sh) => s + sh.count, 0);
    expect(total).toBe(tles.length);
    expect(shells.reduce((s, sh) => s + sh.weight, 0)).toBeCloseTo(1, 10);
  });
});

describe("orbit math", () => {
  it("recovers ~550 km for a Starlink-class mean motion", () => {
    // 15.06 rev/day is ~550 km circular.
    expect(altitudeKm(15.06)).toBeGreaterThan(540);
    expect(altitudeKm(15.06)).toBeLessThan(560);
  });

  it("period at 550 km is ~95.5 min", () => {
    expect(periodSeconds(550) / 60).toBeGreaterThan(95);
    expect(periodSeconds(550) / 60).toBeLessThan(96);
  });

  it("eclipse fraction is 0 at full beta and grows toward 0.4 at beta=0 for LEO", () => {
    expect(eclipseFractionCircular(550, Math.PI / 2 - 1e-9)).toBeCloseTo(0, 6);
    const f0 = eclipseFractionCircular(550, 0);
    expect(f0).toBeGreaterThan(0.3);
    expect(f0).toBeLessThan(0.4);
  });

  it("synthetic eclipse at scale matches the analytic shell fraction within 2 points", () => {
    // One fixed sun direction (equinox-like, beta = 0), a 90-minute sample window, 60 s steps.
    const sun: number[] = [];
    const steps = 90;
    for (let t = 0; t < steps; t++) sun.push(1, 0, 0);
    const set = generateSynthetic(shells, 2000, 99);
    let dark = 0;
    let total = 0;
    for (let i = 0; i < set.count; i++) {
      const lit = sunlitSeriesSynthetic(set, i, 60, sun, steps);
      for (const l of lit) {
        total++;
        if (!l) dark++;
      }
    }
    // Equinox sun (declination 0). Analytic value averages over the generated RAANs.
    const measured = dark / total;
    const analytic = shellEclipseFraction(shells, 0);
    expect(Math.abs(measured - analytic)).toBeLessThan(0.02);
  });

  it("real-snapshot shell fit reports altitudes within physical LEO bounds", () => {
    for (const s of shells) {
      expect(s.altMeanKm).toBeGreaterThan(RE_KM * 0 + 100);
      expect(s.altMeanKm).toBeLessThan(2000);
      expect(s.altStdKm).toBeGreaterThan(0);
    }
  });
});

describe("extrapolation formulas", () => {
  it("sunlit + eclipse fractions sum to 1", () => {
    const m = projectMetrics(shells, 1000, 0.2, DEFAULT_POWER);
    expect(m.eclipseFraction + m.sunlitFraction).toBeCloseTo(1, 12);
  });

  it("scales linearly with N", () => {
    const a = projectMetrics(shells, 10_000, 0.2, DEFAULT_POWER);
    const b = projectMetrics(shells, 1_000_000, 0.2, DEFAULT_POWER);
    expect(b.litSatellites / a.litSatellites).toBeCloseTo(100, 6);
    expect(b.solarComputeMw / a.solarComputeMw).toBeCloseTo(100, 6);
    expect(b.naiveBatteryDrawMw / a.naiveBatteryDrawMw).toBeCloseTo(100, 6);
  });

  it("solar compute uses min(solar, compute) per sat", () => {
    const power = { ...DEFAULT_POWER, solarKwPerSat: 2, computeKwPerSat: 0.5 };
    const m = projectMetrics(shells, 1000, 0, power);
    expect(m.solarComputeMw).toBeCloseTo((m.litSatellites * 0.5) / 1000, 12);
  });

  it("naive draw is N * computeKw", () => {
    const m = projectMetrics(shells, 1_000_000, 0, DEFAULT_POWER);
    expect(m.naiveBatteryDrawMw).toBeCloseTo((1_000_000 * DEFAULT_POWER.computeKwPerSat) / 1000, 6);
  });

  it("stalls every sat when the battery is too small for an eclipse", () => {
    const m = projectMetrics(shells, 1000, 0, { ...DEFAULT_POWER, batteryKwhPerSat: 0 });
    expect(m.stalledFraction).toBeCloseTo(1, 12);
    expect(m.stalledSatellites).toBeCloseTo(1000, 6);
  });

  it("rejects a negative satellite count", () => {
    expect(() => projectMetrics(shells, -1, 0, DEFAULT_POWER)).toThrow(RangeError);
  });
});
