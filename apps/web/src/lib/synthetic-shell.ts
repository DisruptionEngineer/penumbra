// Seeded synthetic shell model for PROJECTED constellation scale (not tracked).
// Shells are fitted to the real CelesTrak snapshot: clustered by inclination, mean altitude
// from mean motion, altitude spread from each cluster. Positions use circular-orbit math;
// eclipse uses a cylindrical Earth shadow. Pure TypeScript: no satellite.js, safe in the browser.
import type { TleRecord } from "./orbit";
import type { Vec3 } from "./geo";

export const MU_KM3_S2 = 398600.4418;
export const RE_KM = 6378.137;
const DEG = Math.PI / 180;
const TWO_PI = 2 * Math.PI;

export const MIN_SHELL_SPREAD_KM = 5;
export const MIN_ALT_KM = 160;
export const MAX_ALT_KM = 2000;

export interface Shell {
  incDeg: number;
  altMeanKm: number;
  altStdKm: number;
  count: number;
  /** Fraction of the real snapshot in this shell. Weights sum to 1. */
  weight: number;
}

/** Circular-orbit altitude (km) from mean motion (rev/day). */
export function altitudeKm(meanMotionRevPerDay: number): number {
  if (!Number.isFinite(meanMotionRevPerDay) || meanMotionRevPerDay <= 0) {
    throw new RangeError(`altitudeKm: bad mean motion ${meanMotionRevPerDay}`);
  }
  const periodS = 86400 / meanMotionRevPerDay;
  const a = Math.cbrt(MU_KM3_S2 * (periodS / TWO_PI) ** 2);
  return a - RE_KM;
}

function mean(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

/** Fit shells to the real TLE set: greedy clusters of inclination within `incTolDeg`. */
export function fitShells(tles: TleRecord[], incTolDeg = 2): Shell[] {
  if (tles.length === 0) throw new Error("fitShells: no TLEs to fit");
  const rows = tles
    .map((t) => {
      const f = t.line2.trim().split(/\s+/);
      const inc = Number(f[2]);
      const alt = altitudeKm(Number(f[7]));
      if (!Number.isFinite(inc)) throw new Error(`fitShells: bad inclination in ${t.name}`);
      return { inc, alt };
    })
    .sort((a, b) => a.inc - b.inc);

  const groups: { incs: number[]; alts: number[] }[] = [];
  for (const r of rows) {
    const g = groups[groups.length - 1];
    if (g && r.inc - g.incs[0] <= incTolDeg) {
      g.incs.push(r.inc);
      g.alts.push(r.alt);
    } else {
      groups.push({ incs: [r.inc], alts: [r.alt] });
    }
  }

  return groups.map((g) => {
    const m = mean(g.alts);
    const variance = mean(g.alts.map((a) => (a - m) ** 2));
    return {
      incDeg: mean(g.incs),
      altMeanKm: m,
      altStdKm: Math.max(MIN_SHELL_SPREAD_KM, Math.sqrt(variance)),
      count: g.alts.length,
      weight: g.alts.length / rows.length,
    };
  });
}

/** mulberry32: small seeded PRNG, uniform in [0, 1). Same seed, same sequence. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number): number {
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TWO_PI * u2);
}

/** Per-satellite circular-orbit elements in typed arrays. No per-entity objects. */
export interface SyntheticSet {
  readonly count: number;
  readonly altKm: Float32Array;
  readonly incRad: Float32Array;
  readonly raanRad: Float32Array;
  /** Argument of latitude at t = 0, radians. */
  readonly phaseRad: Float32Array;
}

/** Deterministic: the same (shells, count, seed) always gives the same set. */
export function generateSynthetic(shells: Shell[], count: number, seed: number): SyntheticSet {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`generateSynthetic: bad count ${count}`);
  if (shells.length === 0) throw new Error("generateSynthetic: no shells");
  const cum: number[] = [];
  let acc = 0;
  for (const s of shells) {
    acc += s.weight;
    cum.push(acc);
  }
  const rng = mulberry32(seed);
  const altKm = new Float32Array(count);
  const incRad = new Float32Array(count);
  const raanRad = new Float32Array(count);
  const phaseRad = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = rng();
    let k = 0;
    while (k < cum.length - 1 && r > cum[k]) k++;
    const s = shells[k];
    const alt = s.altMeanKm + s.altStdKm * gaussian(rng);
    altKm[i] = Math.min(MAX_ALT_KM, Math.max(MIN_ALT_KM, alt));
    incRad[i] = s.incDeg * DEG;
    raanRad[i] = TWO_PI * rng();
    phaseRad[i] = TWO_PI * rng();
  }
  return { count, altKm, incRad, raanRad, phaseRad };
}

/** ECI position (km) of satellite i at tS seconds after the window start. Writes into `out`. */
export function eciAt(set: SyntheticSet, i: number, tS: number, out: Float64Array): void {
  const a = RE_KM + set.altKm[i];
  const n = Math.sqrt(MU_KM3_S2 / (a * a * a));
  const u = set.phaseRad[i] + n * tS;
  const cu = Math.cos(u);
  const su = Math.sin(u);
  const cO = Math.cos(set.raanRad[i]);
  const sO = Math.sin(set.raanRad[i]);
  const ci = Math.cos(set.incRad[i]);
  const si = Math.sin(set.incRad[i]);
  out[0] = a * (cO * cu - sO * su * ci);
  out[1] = a * (sO * cu + cO * su * ci);
  out[2] = a * su * si;
}

/** Cylindrical Earth shadow: true when the satellite at ECI position p is sunlit. */
export function litEci(px: number, py: number, pz: number, sun: Vec3): boolean {
  const d = px * sun[0] + py * sun[1] + pz * sun[2];
  if (d >= 0) return true;
  const ox = px - d * sun[0];
  const oy = py - d * sun[1];
  const oz = pz - d * sun[2];
  return ox * ox + oy * oy + oz * oz >= RE_KM * RE_KM;
}

/**
 * Sunlit flags for satellite i over `steps` samples. `sunEci` is a flat array of unit sun
 * vectors, 3 numbers per step. Matches the cylindrical test used by the shader.
 */
export function sunlitSeriesSynthetic(
  set: SyntheticSet,
  i: number,
  stepSec: number,
  sunEci: number[],
  steps: number,
): boolean[] {
  const p = new Float64Array(3);
  const out: boolean[] = [];
  for (let t = 0; t < steps; t++) {
    eciAt(set, i, t * stepSec, p);
    out.push(litEci(p[0], p[1], p[2], [sunEci[3 * t], sunEci[3 * t + 1], sunEci[3 * t + 2]]));
  }
  return out;
}

/** Eclipse fraction of a circular orbit at radius r (km) and sun beta angle (rad). */
export function eclipseFractionCircular(altKm: number, betaRad: number): number {
  const r = RE_KM + altKm;
  const ratio = Math.sqrt(1 - (RE_KM / r) ** 2) / Math.abs(Math.cos(betaRad));
  if (!Number.isFinite(ratio) || ratio >= 1) return 0;
  return Math.acos(ratio) / Math.PI;
}

/**
 * Eclipse fraction for a shell (inclination, altitude) with uniformly distributed RAAN and a
 * fixed sun declination. Averages eclipseFractionCircular over the beta each RAAN produces, so it
 * matches a generated set. Uses the orbit normal n(O) = (sinO sin i, -cosO sin i, cos i) and
 * sun s = (cosD, 0, sinD); beta = asin(n . s).
 */
export function shellEclipseUniformRaan(altKm: number, incDeg: number, sunDeclRad: number, samples = 720): number {
  const i = incDeg * DEG;
  const si = Math.sin(i);
  const ci = Math.cos(i);
  const cd = Math.cos(sunDeclRad);
  const sd = Math.sin(sunDeclRad);
  let acc = 0;
  for (let k = 0; k < samples; k++) {
    const O = (TWO_PI * (k + 0.5)) / samples;
    const dot = Math.sin(O) * si * cd + ci * sd;
    const beta = Math.asin(Math.max(-1, Math.min(1, dot)));
    acc += eclipseFractionCircular(altKm, beta);
  }
  return acc / samples;
}

/** Orthographic view basis centred on (latDeg, lonDeg), in ECEF. */
export interface ViewBasis {
  center: Vec3;
  east: Vec3;
  north: Vec3;
}

export function viewBasis(latDeg: number, lonDeg: number): ViewBasis {
  const phi = latDeg * DEG;
  const lam = lonDeg * DEG;
  return {
    center: [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)],
    east: [-Math.sin(lam), Math.cos(lam), 0],
    north: [-Math.sin(phi) * Math.cos(lam), -Math.sin(phi) * Math.sin(lam), Math.cos(phi)],
  };
}

/**
 * CPU mirror of the GPU vertex shader. Writes [screenX, screenY, visible(0|1), lit(0|1)] into
 * `out`. screenX/Y are on the unit disk (right, up), as in geo.orthographic. Used for click-pick
 * and parity tests. Allocation-free.
 */
export function projectSynthetic(
  set: SyntheticSet,
  i: number,
  tS: number,
  gmst: number,
  sun: Vec3,
  basis: ViewBasis,
  p: Float64Array,
  out: Float64Array,
): void {
  eciAt(set, i, tS, p);
  const lit = litEci(p[0], p[1], p[2], sun);
  const cg = Math.cos(gmst);
  const sg = Math.sin(gmst);
  const ex = cg * p[0] + sg * p[1];
  const ey = -sg * p[0] + cg * p[1];
  const ez = p[2];
  const len = Math.hypot(ex, ey, ez);
  const qx = ex / len;
  const qy = ey / len;
  const qz = ez / len;
  const c = basis.center;
  out[0] = qx * basis.east[0] + qy * basis.east[1] + qz * basis.east[2];
  out[1] = qx * basis.north[0] + qy * basis.north[1] + qz * basis.north[2];
  out[2] = qx * c[0] + qy * c[1] + qz * c[2] >= 0 ? 1 : 0;
  out[3] = lit ? 1 : 0;
}
