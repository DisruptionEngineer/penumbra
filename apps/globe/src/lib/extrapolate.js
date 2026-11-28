// Extrapolated (PROJECTED, not tracked) constellation metrics. Every number here is an
// explicit formula over the fitted shells, labelled PROJECTED in the UI.
import { shellEclipseUniformRaan } from "./synthetic-shell.js";

/** Default assumptions. Deliberately round and labelled as assumptions in the UI. */
export const DEFAULT_POWER = Object.freeze({
  solarKwPerSat: 1.0,
  computeKwPerSat: 0.5,
  batteryKwhPerSat: 0.5,
});

const MU = 398600.4418;
const RE = 6378.137;

/** Circular-orbit period (s) from altitude (km). */
export function periodSeconds(altKm) {
  const a = RE + altKm;
  return 2 * Math.PI * Math.sqrt((a * a * a) / MU);
}

/** Eclipse fraction for a shell-weighted constellation at a sun declination. */
export function shellEclipseFraction(shells, sunDeclRad) {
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
 *   sunlitFraction = 1 - eclipseFraction
 *   litSatellites  = N * sunlitFraction
 *   stalled: a battery-only design stalls a shell when one eclipse needs more energy than
 *            the battery holds (computeKw * eclipseHours > batteryKwh).
 */
export function projectMetrics(shells, satellites, sunDeclRad, power) {
  if (!Number.isInteger(satellites) || satellites < 0) {
    throw new RangeError(`projectMetrics: bad satellites ${satellites}`);
  }
  const eclipseFraction = shellEclipseFraction(shells, sunDeclRad);
  const sunlitFraction = 1 - eclipseFraction;
  const litSatellites = satellites * sunlitFraction;
  const usableKw = Math.min(power.solarKwPerSat, power.computeKwPerSat);
  const solarComputeMw = (litSatellites * usableKw) / 1000;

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
