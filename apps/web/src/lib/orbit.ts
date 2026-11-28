import {
  jday,
  propagate,
  shadowFraction,
  sunPos,
  twoline2satrec,
  type SatRec,
} from "satellite.js";

export interface TleRecord {
  name: string;
  line1: string;
  line2: string;
}

export function toSatrec(tle: TleRecord): SatRec {
  return twoline2satrec(tle.line1, tle.line2);
}

/**
 * True when the satellite is fully lit by the Sun at `date`.
 * Uses satellite.js shadowFraction: 0 = fully lit, 1 = umbra, between = penumbra.
 * Returns null if SGP4 cannot propagate the epoch (decayed or error).
 */
export function isSunlit(satrec: SatRec, date: Date): boolean | null {
  const pv = propagate(satrec, date);
  if (!pv || typeof pv.position === "boolean") return null;
  const j = jday(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
  const sun = sunPos(j);
  return shadowFraction(sun.rsun, pv.position) === 0;
}

/**
 * Sunlit flag sampled every `stepSec` seconds from `startMs`, for `steps` samples.
 * A null sample (propagation failure) is treated as not sunlit, the conservative choice.
 */
export function sunlitSeries(
  satrec: SatRec,
  startMs: number,
  stepSec: number,
  steps: number,
): boolean[] {
  const out: boolean[] = [];
  for (let i = 0; i < steps; i++) {
    const sunlit = isSunlit(satrec, new Date(startMs + i * stepSec * 1000));
    out.push(sunlit === true);
  }
  return out;
}
