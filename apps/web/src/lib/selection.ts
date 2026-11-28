// Selection, track mode and layer state for the globe, plus the pick and geometry helpers the view
// needs. Pure: no React and no DOM, so each rule is unit-tested in selection.test.ts.
// Interaction model (select, track, Esc or empty-click to leave) follows the pattern of the MIT
// reference project noted in THIRD_PARTY_NOTICES.md; the code here is written for Penumbra data.
import type { LatLon, Vec3 } from "./geo";
import { altitudeKm, eciAt, litEci, projectSynthetic, type SyntheticSet, type ViewBasis } from "./synthetic-shell";

const DEG = Math.PI / 180;

/** Click tolerance around a satellite dot, in CSS pixels. */
export const PICK_RADIUS_PX = 10;

export type Selection = { kind: "real"; index: number } | { kind: "synthetic"; index: number };

export interface ViewState {
  readonly selected: Selection | null;
  readonly tracking: boolean;
}

export const NO_VIEW: ViewState = { selected: null, tracking: false };

/** Selecting a satellite never starts tracking; the user presses Track. */
export function selectSatellite(sel: Selection): ViewState {
  return { selected: sel, tracking: false };
}

/** Track toggles only when something is selected. */
export function toggleTracking(v: ViewState): ViewState {
  return v.selected ? { selected: v.selected, tracking: !v.tracking } : v;
}

export function stopTracking(v: ViewState): ViewState {
  return v.tracking ? { selected: v.selected, tracking: false } : v;
}

/** Esc and clicks on empty globe: leave track mode first, then clear the selection. */
export function dismiss(v: ViewState): ViewState {
  return v.tracking ? stopTracking(v) : NO_VIEW;
}

export interface TleOrbit {
  noradId: number;
  incDeg: number;
  altKm: number;
}

/** Reads NORAD id, inclination and circular-orbit altitude from a TLE pair (fixed columns). */
export function parseTleOrbit(line1: string, line2: string): TleOrbit {
  const noradId = Number.parseInt(line1.slice(2, 7), 10);
  const incDeg = Number.parseFloat(line2.slice(8, 16));
  const meanMotion = Number.parseFloat(line2.slice(52, 63));
  if (!Number.isFinite(noradId) || !Number.isFinite(incDeg) || !Number.isFinite(meanMotion)) {
    throw new RangeError("parseTleOrbit: malformed TLE");
  }
  return { noradId, incDeg, altKm: altitudeKm(meanMotion) };
}

/** A projected satellite on the disk. Coordinates are CSS pixels. */
export interface ScreenPoint {
  x: number;
  y: number;
  visible: boolean;
  index: number;
}

/** Index of the nearest visible point within radiusPx, or null. */
export function nearestPoint(points: readonly ScreenPoint[], mx: number, my: number, radiusPx: number): number | null {
  let best: number | null = null;
  let bestD = radiusPx;
  for (const p of points) {
    if (!p.visible) continue;
    const d = Math.hypot(p.x - mx, p.y - my);
    if (d <= bestD) {
      best = p.index;
      bestD = d;
    }
  }
  return best;
}

export interface DiskFrame {
  tS: number;
  gmst: number;
  sun: Vec3;
  basis: ViewBasis;
}

export interface Disk {
  cx: number;
  cy: number;
  radius: number;
}

/**
 * Nearest visible synthetic satellite to a click, or null. Runs the CPU mirror of the GPU vertex
 * shader over the whole set, once per click, without allocating per satellite.
 */
export function pickSynthetic(
  set: SyntheticSet,
  frame: DiskFrame,
  disk: Disk,
  mx: number,
  my: number,
  radiusPx: number = PICK_RADIUS_PX,
): number | null {
  const p = new Float64Array(3);
  const out = new Float64Array(4);
  let best: number | null = null;
  let bestD = radiusPx;
  for (let i = 0; i < set.count; i++) {
    projectSynthetic(set, i, frame.tS, frame.gmst, frame.sun, frame.basis, p, out);
    if (out[2] === 0) continue;
    const d = Math.hypot(disk.cx + out[0] * disk.radius - mx, disk.cy - out[1] * disk.radius - my);
    if (d <= bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}

export interface SyntheticSatInfo {
  altKm: number;
  incDeg: number;
  lit: boolean;
  latDeg: number;
  lonDeg: number;
}

/** Altitude, inclination, sunlit state and sub-satellite point of synthetic satellite i at tS. */
export function describeSynthetic(set: SyntheticSet, i: number, tS: number, gmst: number, sun: Vec3): SyntheticSatInfo {
  const p = new Float64Array(3);
  eciAt(set, i, tS, p);
  const c = Math.cos(gmst);
  const s = Math.sin(gmst);
  const ex = c * p[0] + s * p[1];
  const ey = -s * p[0] + c * p[1];
  const ez = p[2];
  const r = Math.hypot(ex, ey, ez);
  return {
    altKm: set.altKm[i],
    incDeg: set.incRad[i] / DEG,
    lit: litEci(p[0], p[1], p[2], sun),
    latDeg: Math.asin(ez / r) / DEG,
    lonDeg: Math.atan2(ey, ex) / DEG,
  };
}

function unit(v: Vec3): Vec3 {
  const n = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / n, v[1] / n, v[2] / n];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/**
 * The day/night boundary: the great circle perpendicular to the sub-solar direction.
 * Returns n + 1 points; the last repeats the first so the ring closes when drawn.
 */
export function terminatorPoints(subLatDeg: number, subLonDeg: number, n: number): LatLon[] {
  const phi = subLatDeg * DEG;
  const lam = subLonDeg * DEG;
  const s: Vec3 = [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
  const ref: Vec3 = Math.abs(s[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u = unit(cross(ref, s));
  const w = cross(s, u);
  const pts: LatLon[] = [];
  for (let k = 0; k <= n; k++) {
    const t = (2 * Math.PI * k) / n;
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const x = c * u[0] + sn * w[0];
    const y = c * u[1] + sn * w[1];
    const z = c * u[2] + sn * w[2];
    pts.push({ latDeg: Math.asin(Math.max(-1, Math.min(1, z))) / DEG, lonDeg: Math.atan2(y, x) / DEG, altKm: 0 });
  }
  return pts;
}
