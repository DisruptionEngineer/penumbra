// Seeded synthetic shell model for PROJECTED constellation scale (not tracked).
// Shells are fitted to the real CelesTrak snapshot: clustered by inclination, mean altitude
// from mean motion, altitude spread from each cluster. Positions use circular-orbit math;
// eclipse uses a cylindrical Earth shadow. Pure JS: no satellite.js, safe in the browser.

export const MU_KM3_S2 = 398600.4418;
export const RE_KM = 6378.137;
const DEG = Math.PI / 180;
const TWO_PI = 2 * Math.PI;

export const MIN_SHELL_SPREAD_KM = 5;
export const MIN_ALT_KM = 160;
export const MAX_ALT_KM = 2000;

/** Circular-orbit altitude (km) from mean motion (rev/day). */
export function altitudeKm(meanMotionRevPerDay) {
  if (!Number.isFinite(meanMotionRevPerDay) || meanMotionRevPerDay <= 0) {
    throw new RangeError(`altitudeKm: bad mean motion ${meanMotionRevPerDay}`);
  }
  const periodS = 86400 / meanMotionRevPerDay;
  const a = Math.cbrt(MU_KM3_S2 * (periodS / TWO_PI) ** 2);
  return a - RE_KM;
}

function mean(xs) {
  return xs.reduce((s, x) => s + x, 0) / xs.length;
}

/**
 * Fit shells to the real TLE set: greedy clusters of inclination within incTolDeg.
 * @param {{line2: string, name: string}[]} tles
 * @returns {{incDeg:number, altMeanKm:number, altStdKm:number, count:number, weight:number}[]}
 */
export function fitShells(tles, incTolDeg = 2) {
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

  const groups = [];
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
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng) {
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TWO_PI * u2);
}

/**
 * Deterministic: the same (shells, count, seed) always gives the same set.
 * Per-satellite elements live in typed arrays; no per-entity objects.
 */
export function generateSynthetic(shells, count, seed) {
  if (!Number.isInteger(count) || count < 0) throw new RangeError(`generateSynthetic: bad count ${count}`);
  if (shells.length === 0) throw new Error("generateSynthetic: no shells");
  const cum = [];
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

/** ECI position (km) of satellite i at tS seconds after the window start. Writes into out. */
export function eciAt(set, i, tS, out) {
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
export function litEci(px, py, pz, sun) {
  const d = px * sun[0] + py * sun[1] + pz * sun[2];
  if (d >= 0) return true;
  const ox = px - d * sun[0];
  const oy = py - d * sun[1];
  const oz = pz - d * sun[2];
  return ox * ox + oy * oy + oz * oz >= RE_KM * RE_KM;
}

/** Eclipse fraction of a circular orbit at radius altKm and sun beta angle betaRad. */
export function eclipseFractionCircular(altKm, betaRad) {
  const r = RE_KM + altKm;
  const ratio = Math.sqrt(1 - (RE_KM / r) ** 2) / Math.abs(Math.cos(betaRad));
  if (!Number.isFinite(ratio) || ratio >= 1) return 0;
  return Math.acos(ratio) / Math.PI;
}

/**
 * Eclipse fraction for a shell with uniformly distributed RAAN and a fixed sun declination.
 * Averages eclipseFractionCircular over the beta each RAAN produces.
 */
export function shellEclipseUniformRaan(altKm, incDeg, sunDeclRad, samples = 720) {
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
