// Extrapolated (PROJECTED, not tracked) constellation metrics. Every number here is a
// SIMULATED/PROJECTED result from explicit formulas; see docs/SCALING.md for derivations.
import type { Shell } from "./synthetic-shell";
import { shellEclipseUniformRaan } from "./synthetic-shell";

export interface PowerAssumptions {
  /** Solar array output per satellite in full sun, kW. Adjustable; default is an assumption, not a sourced figure. */
  solarKwPerSat: number;
  /** Compute load per satellite, kW. */
  computeKwPerSat: number;
  /** Usable battery energy per satellite, kWh. */
  batteryKwhPerSat: number;
}

/** Default assumptions. Deliberately round and labelled as assumptions in the UI. */
export const DEFAULT_POWER: PowerAssumptions = {
  solarKwPerSat: 1.0,
  computeKwPerSat: 0.5,
  batteryKwhPerSat: 0.5,
};

export interface ProjectedMetrics {
  satellites: number;
  /** Shell-weighted eclipse fraction (0..1). */
  eclipseFraction: number;
  /** 1 - eclipseFraction. */
  sunlitFraction: number;
  /** Sats * sunlitFraction, the expected number of sats lit at a random instant. */
  litSatellites: number;
  /** Aggregate compute capacity in MW that is powered at a random instant (sunlit sats only). */
  solarComputeMw: number;
  /** Compute that a naive battery-only design would need to draw over the orbit, MWh per orbit-average. */
  naiveBatteryDrawMw: number;
  /** Sats that cannot finish an eclipse on battery under the naive design. */
  stalledSatellites: number;
  stalledFraction: number;
}

/** Circular-orbit period (s) from altitude (km). */
export function periodSeconds(altKm: number): number {
  const MU = 398600.4418;
  const RE = 6378.137;
  const a = RE + altKm;
  return 2 * Math.PI * Math.sqrt((a * a * a) / MU);
}

/**
 * Eclipse fraction for a shell-weighted constellation at a sun beta angle.
 * Weights are the shell fractions; each shell uses its mean altitude.
 */
export function shellEclipseFraction(shells: Shell[], sunDeclRad: number): number {
  let acc = 0;
  let w = 0;
  for (const s of shells) {
    acc += s.weight * shellEclipseUniformRaan(s.altMeanKm, s.incDeg, sunDeclRad);
    w += s.weight;
  }
  if (w === 0) throw new Error("shellEclipseFraction: zero total shell weight");
  return acc / w;
}

/**
 * Projected metrics at N satellites.
 *   sunlitFraction   = 1 - eclipseFraction
 *   litSatellites    = N * sunlitFraction
 *   solarComputeMw   = litSatellites * min(solarKw, computeKw) / 1000
 *   naive battery    = a battery-only design must carry computeKw through the longest eclipse of
 *                      its orbit, so it stalls if computeKw * eclipseHours > batteryKwh.
 *                      stalled fraction = weight of shells where that inequality fails.
 */
export function projectMetrics(
  shells: Shell[],
  satellites: number,
  sunDeclRad: number,
  power: PowerAssumptions,
): ProjectedMetrics {
  if (!Number.isInteger(satellites) || satellites < 0) {
    throw new RangeError(`projectMetrics: bad satellites ${satellites}`);
  }
  const eclipseFraction = shellEclipseFraction(shells, sunDeclRad);
  const sunlitFraction = 1 - eclipseFraction;
  const litSatellites = satellites * sunlitFraction;
  const usableKw = Math.min(power.solarKwPerSat, power.computeKwPerSat);
  const solarComputeMw = (litSatellites * usableKw) / 1000;

  // Naive battery-only design: every sat draws computeKw at all times, so the whole
  // constellation draws N * computeKw from batteries. A shell stalls when one eclipse
  // needs more energy than the battery holds.
  let stalledWeight = 0;
  for (const s of shells) {
    const shellEclipse = shellEclipseUniformRaan(s.altMeanKm, s.incDeg, sunDeclRad);
    const eclipseH = (shellEclipse * periodSeconds(s.altMeanKm)) / 3600;
    if (power.computeKwPerSat * eclipseH > power.batteryKwhPerSat) stalledWeight += s.weight;
  }
  return {
    satellites,
    eclipseFraction,
    sunlitFraction,
    litSatellites,
    solarComputeMw,
    naiveBatteryDrawMw: (satellites * power.computeKwPerSat) / 1000,
    stalledSatellites: satellites * stalledWeight,
    stalledFraction: stalledWeight,
  };
}
