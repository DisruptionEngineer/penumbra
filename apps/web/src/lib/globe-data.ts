import snapshot from "../../data/starlink-snapshot.json";
import { buildWindow, type Placement } from "./comparison";
import { subpoint, subsolar } from "./globe";
import type { LatLon } from "./geo";
import { toSatrec, type TleRecord } from "./orbit";
import type { Job } from "./scheduler";
import { SCENARIO } from "./scenario";
import { gstime } from "satellite.js";

/** GMST in radians for a date. */
export function gmstRad(date: Date): number {
  return gstime(date);
}

/** Sub-solar point as a unit vector in ECI (Earth-centred inertial), matching the sun model. */
export function sunEciUnit(date: Date): [number, number, number] {
  const s = subsolar(date);
  const phi = (s.latDeg * Math.PI) / 180;
  const gmst = gmstRad(date);
  const lam = (s.lonDeg * Math.PI) / 180 + gmst;
  return [Math.cos(phi) * Math.cos(lam), Math.cos(phi) * Math.sin(lam), Math.sin(phi)];
}

/**
 * Serialisable window handed from the server page to the globe. Satellite
 * propagation runs here on the server so the browser bundle never loads satellite.js.
 */
export interface GlobeData {
  startMs: number;
  stepSec: number;
  steps: number;
  tles: TleRecord[];
  /** subPoints[satIndex][step]; null when SGP4 cannot propagate that sample. */
  subPoints: (LatLon | null)[][];
  /** sunlit[satIndex][step], the same series the scheduler consumed. */
  sunlit: boolean[][];
  /** Sub-solar point per step. */
  sun: LatLon[];
  /** Greenwich mean sidereal time per step, radians (ECI to ECEF rotation). */
  gmst: number[];
  /** Sub-solar unit vector in ECI per step, flat [x0,y0,z0,x1,...] for the synthetic layer. */
  sunEci: number[];
  jobs: Job[];
  placements: Placement[];
}

export function loadGlobeData(): GlobeData {
  const w = buildWindow(snapshot.satellites, SCENARIO);
  const satrecs = snapshot.satellites.map(toSatrec);
  const dateAt = (step: number) => new Date(w.startMs + step * w.stepSec * 1000);
  const steps = Array.from({ length: w.steps }, (_, s) => s);
  return {
    startMs: w.startMs,
    stepSec: w.stepSec,
    steps: w.steps,
    tles: snapshot.satellites,
    subPoints: satrecs.map((r) => steps.map((s) => subpoint(r, dateAt(s)))),
    sunlit: w.sats.map((s) => s.sunlit),
    sun: steps.map((s) => subsolar(dateAt(s))),
    gmst: steps.map((s) => gmstRad(dateAt(s))),
    sunEci: steps.flatMap((s) => sunEciUnit(dateAt(s))),
    jobs: w.jobs,
    placements: w.placements,
  };
}
