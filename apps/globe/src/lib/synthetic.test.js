import { describe, expect, it } from "vitest";
import snapshot from "../data/starlink-snapshot.json";
import results from "../data/results.json";
import {
  altitudeKm,
  eclipseFractionCircular,
  fitShells,
  generateSynthetic,
  mulberry32,
  RE_KM,
  MIN_ALT_KM,
  MAX_ALT_KM,
  shellEclipseUniformRaan,
  eciAt,
  litEci,
} from "./synthetic-shell.js";
import { DEFAULT_POWER, periodSeconds, projectMetrics, shellEclipseFraction } from "./extrapolate.js";
import { SCALE_PRESETS, presetById, isSynthetic, SYNTHETIC_SEED } from "./scale.js";
import { comparisonView } from "./comparison.js";
import { eciToLonLatAlt, gmstRad } from "./geo.js";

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
    const m = xs.reduce((s, x) => s + x, 0) / xs.length;
    expect(m).toBeGreaterThan(0.45);
    expect(m).toBeLessThan(0.55);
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
    const sun = [];
    const steps = 90;
    for (let t = 0; t < steps; t++) sun.push(1, 0, 0);
    const set = generateSynthetic(shells, 2000, 99);
    const p = new Float64Array(3);
    let dark = 0;
    let total = 0;
    for (let i = 0; i < set.count; i++) {
      for (let t = 0; t < steps; t++) {
        eciAt(set, i, t * 60, p);
        total++;
        if (!litEci(p[0], p[1], p[2], [sun[3 * t], sun[3 * t + 1], sun[3 * t + 2]])) dark++;
      }
    }
    const measured = dark / total;
    const analytic = shellEclipseFraction(shells, 0);
    expect(Math.abs(measured - analytic)).toBeLessThan(0.02);
  });

  it("real-snapshot shell fit reports altitudes within physical LEO bounds", () => {
    for (const s of shells) {
      expect(s.altMeanKm).toBeGreaterThan(100);
      expect(s.altMeanKm).toBeLessThan(2000);
      expect(s.altStdKm).toBeGreaterThan(0);
    }
    expect(RE_KM).toBeGreaterThan(6000);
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

describe("scale presets", () => {
  it("orders real first and labels the synthetic presets", () => {
    expect(SCALE_PRESETS.map((p) => p.id)).toEqual(["real", "10k", "100k", "1m"]);
    expect(isSynthetic(presetById("real"))).toBe(false);
    expect(presetById("100k").count).toBe(100_000);
    expect(presetById("1m").count).toBe(1_000_000);
    expect(isSynthetic(presetById("10k"))).toBe(true);
  });

  it("rejects an unknown preset id", () => {
    expect(() => presetById("bogus")).toThrow(RangeError);
  });

  it("uses a fixed seed", () => {
    expect(SYNTHETIC_SEED).toBe(20261127);
  });
});

describe("comparison view", () => {
  it("reads the SIMULATED numbers from results.json without changing them", () => {
    const v = comparisonView(results);
    expect(v.label).toBe("SIMULATED");
    const completed = v.rows.find((r) => r.key === "completed");
    expect(completed.sunlit).toBe(results.sunlit.completed);
    expect(completed.naive).toBe(results.naive.completed);
    const stalled = v.rows.find((r) => r.key === "stalledSatSteps");
    expect(stalled.naive).toBe(results.naive.stalledSatSteps);
    expect(v.notes[0]).toContain(`naive ${results.naive.missed}`);
  });
});

describe("ECI to geodetic", () => {
  it("places a point on the equator at 90 degrees east for GMST=0", () => {
    const g = eciToLonLatAlt(0, RE_KM + 550, 0, 0);
    expect(g.latDeg).toBeCloseTo(0, 6);
    expect(g.lonDeg).toBeCloseTo(90, 6);
    expect(g.altM).toBeCloseTo(550_000, 0);
  });

  it("gmstRad returns a value in [0, 2*pi)", () => {
    const r = gmstRad(new Date("2026-11-28T12:00:00Z"));
    expect(r).toBeGreaterThanOrEqual(0);
    expect(r).toBeLessThan(2 * Math.PI);
  });
});
