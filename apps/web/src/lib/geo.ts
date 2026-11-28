import type { Placement } from "./comparison";

const DEG = Math.PI / 180;

export type Vec3 = [number, number, number];

export interface LatLon {
  latDeg: number;
  lonDeg: number;
  altKm: number;
}

export interface Projected {
  /** Screen-right component on the unit disk. */
  x: number;
  /** Screen-up component on the unit disk. */
  y: number;
  /** False when the point is on the far side of the globe. */
  visible: boolean;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Wrap a longitude in degrees into [-180, 180). */
export function wrapLon(lonDeg: number): number {
  return ((((lonDeg + 180) % 360) + 360) % 360) - 180;
}

/** Cosine of the angle between a surface point and the sub-solar point. >0 is daylight. */
export function sunDot(latDeg: number, lonDeg: number, subLatDeg: number, subLonDeg: number): number {
  const phi = latDeg * DEG;
  const phiS = subLatDeg * DEG;
  const dLam = (lonDeg - subLonDeg) * DEG;
  return Math.sin(phi) * Math.sin(phiS) + Math.cos(phi) * Math.cos(phiS) * Math.cos(dLam);
}

/** Orthographic projection centred on (cLatDeg, cLonDeg). */
export function orthographic(latDeg: number, lonDeg: number, cLatDeg: number, cLonDeg: number): Projected {
  const phi = latDeg * DEG;
  const phi0 = cLatDeg * DEG;
  const dLam = (lonDeg - cLonDeg) * DEG;
  const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dLam);
  return {
    x: Math.cos(phi) * Math.sin(dLam),
    y: Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(dLam),
    visible: cosC >= 0,
  };
}

/** Inverse of orthographic(): disk coordinates back to lat/lon, or null outside the disk. */
export function inverseOrthographic(x: number, y: number, cLatDeg: number, cLonDeg: number): { latDeg: number; lonDeg: number } | null {
  const rho = Math.hypot(x, y);
  if (rho > 1) return null;
  if (rho === 0) return { latDeg: cLatDeg, lonDeg: cLonDeg };
  const phi0 = cLatDeg * DEG;
  const lam0 = cLonDeg * DEG;
  const c = Math.asin(clamp(rho, -1, 1));
  const sinC = Math.sin(c);
  const cosC = Math.cos(c);
  const phi = Math.asin(clamp(cosC * Math.sin(phi0) + (y * sinC * Math.cos(phi0)) / rho, -1, 1));
  const lam = lam0 + Math.atan2(x * sinC, rho * Math.cos(phi0) * cosC - y * Math.sin(phi0) * sinC);
  return { latDeg: phi / DEG, lonDeg: wrapLon(lam / DEG) };
}

/** Satellite index -> job id for the placements made at `step`. */
export function placementsAt(placements: Placement[], step: number): Map<number, string> {
  const out = new Map<number, string>();
  for (const p of placements) {
    if (p.step === step) out.set(p.satIndex, p.jobId);
  }
  return out;
}

/** Jobs a satellite runs over the whole window, with the number of steps each. */
export function jobsForSat(placements: Placement[], satIndex: number): { jobId: string; steps: number }[] {
  const counts = new Map<string, number>();
  for (const p of placements) {
    if (p.satIndex === satIndex) counts.set(p.jobId, (counts.get(p.jobId) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([jobId, steps]) => ({ jobId, steps }))
    .sort((a, b) => a.jobId.localeCompare(b.jobId));
}
