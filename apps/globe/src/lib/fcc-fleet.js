// A deterministic sample of the six FCC-authorized Starmind shells, for the globe.
// One rendered point represents roughly 42 of the 1,000,000 authorized satellites at the
// default sample size. This is a visual sample of a SIMULATED model, not a tracked catalog.
import { SHELLS, RE_KM, MU_KM3_S2, DEG, sunUnitAt } from "./starmind-model.js";
import { mulberry32 } from "./synthetic-shell.js";
import { gmstRad } from "./geo.js";

const TWO_PI = 2 * Math.PI;

function gaussian(rng) {
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TWO_PI * u2);
}

/**
 * @param {{count?: number, seed?: number, date?: Date}} opts
 * @returns {{count:number, perPoint:number, date:Date, shell:Uint8Array, altKm:Float64Array,
 *            incRad:Float64Array, raanRad:Float64Array, phaseRad:Float64Array}}
 */
export function sampleFleet(opts = {}) {
  const count = opts.count ?? 24000;
  const seed = opts.seed ?? 20270101;
  const date = opts.date ?? new Date(Date.UTC(2027, 5, 21, 6, 0, 0));
  const sun = sunUnitAt(date);
  const rng = mulberry32(seed);
  const shell = new Uint8Array(count);
  const altKm = new Float64Array(count);
  const incRad = new Float64Array(count);
  const raanRad = new Float64Array(count);
  const phaseRad = new Float64Array(count);

  const shares = SHELLS.map((s) => Math.round((s.count / 1_000_000) * count));
  // Put the rounding remainder on the largest shell.
  const diff = count - shares.reduce((a, b) => a + b, 0);
  shares[4] += diff;

  let i = 0;
  let shareSum = 0;
  SHELLS.forEach((s, si) => {
    shareSum += shares[si];
    const end = shareSum;
    const inc = s.incDeg * DEG;
    for (; i < end; i++) {
      shell[i] = si;
      altKm[i] = s.altKm + gaussian(rng) * 4;
      incRad[i] = inc;
      if (s.kind === "sso") {
        // Dawn-dusk local time: 06:00 / 18:00, with ±10° node spread.
        const sign = rng() < 0.5 ? -1 : 1;
        raanRad[i] = sun.ra + sign * Math.PI * 0.5 + (rng() * 2 - 1) * 10 * DEG;
      } else {
        raanRad[i] = rng() * TWO_PI;
      }
      phaseRad[i] = rng() * TWO_PI;
    }
  });

  return { count, perPoint: 1_000_000 / count, date, shell, altKm, incRad, raanRad, phaseRad };
}

/**
 * ECEF lon/lat/alt (deg/deg/m) for sample i at tSec after the sample epoch.
 * Circular orbit; cylindrical shadow. `sun` is the unit Sun vector at that instant.
 */
export function sampleStateAt(fleet, i, tSec, sun, gmst) {
  const a = RE_KM + fleet.altKm[i];
  const n = Math.sqrt(MU_KM3_S2 / (a * a * a));
  const u = fleet.phaseRad[i] + n * tSec;
  const cu = Math.cos(u);
  const su = Math.sin(u);
  const cO = Math.cos(fleet.raanRad[i]);
  const sO = Math.sin(fleet.raanRad[i]);
  const ci = Math.cos(fleet.incRad[i]);
  const si = Math.sin(fleet.incRad[i]);
  const x = a * (cO * cu - sO * su * ci);
  const y = a * (sO * cu + cO * su * ci);
  const z = a * su * si;

  const along = x * sun.x + y * sun.y + z * sun.z;
  let lit = true;
  if (along < 0) {
    const px = x - along * sun.x;
    const py = y - along * sun.y;
    const pz = z - along * sun.z;
    lit = px * px + py * py + pz * pz >= RE_KM * RE_KM;
  }

  const cg = Math.cos(gmst);
  const sg = Math.sin(gmst);
  const ex = cg * x + sg * y;
  const ey = -sg * x + cg * y;
  const ez = z;
  const r = Math.hypot(ex, ey, ez);
  const lat = Math.asin(ez / r);
  let lon = Math.atan2(ey, ex);
  return {
    lonDeg: (((lon * 180) / Math.PI + 540) % 360) - 180,
    latDeg: (lat * 180) / Math.PI,
    altM: (r - RE_KM) * 1000,
    lit,
  };
}

/** Approximate sunlit fraction of the sampled fleet (SIMULATED, sample). */
export function sampleSunlitFraction(fleet, tSec) {
  const date = new Date(fleet.date.getTime() + tSec * 1000);
  const sun = sunUnitAt(date);
  let lit = 0;
  for (let i = 0; i < fleet.count; i++) {
    // cheap internal check (same as sampleStateAt, without lon/lat)
    const a = RE_KM + fleet.altKm[i];
    const n = Math.sqrt(MU_KM3_S2 / (a * a * a));
    const u = fleet.phaseRad[i] + n * tSec;
    const cu = Math.cos(u);
    const su = Math.sin(u);
    const cO = Math.cos(fleet.raanRad[i]);
    const sO = Math.sin(fleet.raanRad[i]);
    const ci = Math.cos(fleet.incRad[i]);
    const si = Math.sin(fleet.incRad[i]);
    const x = a * (cO * cu - sO * su * ci);
    const y = a * (sO * cu + cO * su * ci);
    const z = a * su * si;
    const along = x * sun.x + y * sun.y + z * sun.z;
    if (along >= 0) lit++;
    else {
      const px = x - along * sun.x;
      const py = y - along * sun.y;
      const pz = z - along * sun.z;
      if (px * px + py * py + pz * pz >= RE_KM * RE_KM) lit++;
    }
  }
  return lit / fleet.count;
}
