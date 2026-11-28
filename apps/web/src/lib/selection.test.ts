import { describe, expect, it } from "vitest";
import snapshot from "../../data/starlink-snapshot.json";
import { describeSynthetic, dismiss, NO_VIEW, nearestPoint, parseTleOrbit, pickSynthetic, selectSatellite, stopTracking, terminatorPoints, toggleTracking, type Selection } from "./selection";
import { orthographic, sunDot, type Vec3 } from "./geo";
import { eciAt, fitShells, generateSynthetic, litEci, projectSynthetic, viewBasis } from "./synthetic-shell";

const sat0 = snapshot.satellites[0];
const real: Selection = { kind: "real", index: 0 };
const synth: Selection = { kind: "synthetic", index: 3 };

describe("TLE orbit fields", () => {
  it("reads NORAD id, inclination and an altitude inside the model band", () => {
    const o = parseTleOrbit(sat0.line1, sat0.line2);
    expect(Number.isInteger(o.noradId) && o.noradId > 0).toBe(true);
    expect(o.incDeg).toBeCloseTo(Number.parseFloat(sat0.line2.slice(8, 16)), 4);
    expect(o.altKm).toBeGreaterThan(160);
    expect(o.altKm).toBeLessThan(2000);
  });

  it("rejects a malformed TLE", () => {
    expect(() => parseTleOrbit("junk", "junk")).toThrow(RangeError);
  });
});

describe("selection and track state", () => {
  it("selecting a satellite does not start tracking", () => {
    expect(selectSatellite(real)).toEqual({ selected: real, tracking: false });
  });

  it("track toggles only when something is selected", () => {
    expect(toggleTracking(NO_VIEW)).toEqual(NO_VIEW);
    const on = toggleTracking(selectSatellite(real));
    expect(on.tracking).toBe(true);
    expect(toggleTracking(on).tracking).toBe(false);
  });

  it("selecting another satellite while tracking stops tracking", () => {
    const tracking = toggleTracking(selectSatellite(real));
    expect(selectSatellite(synth)).toEqual({ selected: synth, tracking: false });
    expect(tracking.tracking).toBe(true);
  });

  it("Esc or an empty click leaves track mode first and keeps the selection", () => {
    const tracking = toggleTracking(selectSatellite(real));
    expect(dismiss(tracking)).toEqual({ selected: real, tracking: false });
  });

  it("a second dismiss clears the selection", () => {
    const tracking = toggleTracking(selectSatellite(real));
    expect(dismiss(dismiss(tracking))).toEqual(NO_VIEW);
    expect(dismiss(NO_VIEW)).toEqual(NO_VIEW);
  });

  it("stopTracking is a no-op when not tracking", () => {
    const sel = selectSatellite(real);
    expect(stopTracking(sel)).toBe(sel);
  });

  it("pan or reset while tracking exits track mode and keeps the selection", () => {
    // Globe.tsx calls stopTracking from panBy and resetView, so the camera
    // is no longer re-centred on the satellite after a manual move.
    const tracking = toggleTracking(selectSatellite(real));
    const panned = stopTracking(tracking);
    expect(panned).toEqual({ selected: real, tracking: false });
    expect(toggleTracking(panned).tracking).toBe(true);
  });
});

describe("nearestPoint", () => {
  const pts = [
    { x: 100, y: 100, visible: true, index: 1 },
    { x: 104, y: 100, visible: true, index: 2 },
    { x: 100, y: 101, visible: false, index: 3 },
  ];

  it("picks the nearest visible point within the radius", () => {
    expect(nearestPoint(pts, 103, 100, 10)).toBe(2);
    expect(nearestPoint(pts, 99, 100, 10)).toBe(1);
  });

  it("ignores hidden points", () => {
    expect(nearestPoint([pts[2]], 100, 101, 10)).toBeNull();
  });

  it("returns null outside the radius", () => {
    expect(nearestPoint(pts, 200, 200, 10)).toBeNull();
  });
});

function eciPos(set: ReturnType<typeof generateSynthetic>, i: number, tS: number): [number, number, number] {
  const p = new Float64Array(3);
  eciAt(set, i, tS, p);
  return [p[0], p[1], p[2]];
}

describe("synthetic picking and info", () => {
  const shells = fitShells(snapshot.satellites);
  const set = generateSynthetic(shells, 400, 7);
  const basis = viewBasis(0, 0);
  const sun: Vec3 = [1, 0, 0];
  const frame = { tS: 0, gmst: 0, sun, basis };
  const disk = { cx: 200, cy: 200, radius: 100 };

  function screenOf(i: number): { x: number; y: number; visible: boolean } {
    const out = new Float64Array(4);
    projectSynthetic(set, i, frame.tS, frame.gmst, frame.sun, frame.basis, new Float64Array(3), out);
    return { x: disk.cx + out[0] * disk.radius, y: disk.cy - out[1] * disk.radius, visible: out[2] === 1 };
  }

  it("picks the visible satellite under the click", () => {
    let target = -1;
    for (let i = 0; i < set.count && target < 0; i++) if (screenOf(i).visible) target = i;
    expect(target).toBeGreaterThanOrEqual(0);
    const s = screenOf(target);
    expect(pickSynthetic(set, frame, disk, s.x, s.y)).toBe(target);
  });

  it("returns null for a click far from every satellite", () => {
    expect(pickSynthetic(set, frame, disk, 2, 2)).toBeNull();
  });

  it("reports altitude and inclination from the set and a latitude within the shell inclination", () => {
    for (let i = 0; i < 20; i++) {
      const d = describeSynthetic(set, i, 1234, 0.5, sun);
      expect(d.altKm).toBe(set.altKm[i]);
      expect(d.incDeg).toBeCloseTo(set.incRad[i] * (180 / Math.PI), 4);
      const bound = Math.max(d.incDeg, 180 - d.incDeg) + 1e-3;
      expect(Math.abs(d.latDeg)).toBeLessThanOrEqual(bound);
      expect(d.lit).toBe(litEci(...eciPos(set, i, 1234), sun));
    }
  });
});

describe("terminatorPoints", () => {
  it("returns a closed ring of n+1 points on the day/night boundary", () => {
    const pts = terminatorPoints(10, 20, 180);
    expect(pts).toHaveLength(181);
    expect(pts[0].latDeg).toBeCloseTo(pts[180].latDeg, 6);
    expect(pts[0].lonDeg).toBeCloseTo(pts[180].lonDeg, 6);
    for (const p of pts) {
      expect(Math.abs(sunDot(p.latDeg, p.lonDeg, 10, 20))).toBeLessThan(1e-9);
    }
  });

  it("is correct for a sub-solar point near a pole", () => {
    for (const p of terminatorPoints(89.5, 0, 90)) {
      expect(Math.abs(sunDot(p.latDeg, p.lonDeg, 89.5, 0))).toBeLessThan(1e-9);
    }
  });

  it("projects to the visible hemisphere as a ring of screen points", () => {
    const visible = terminatorPoints(0, 0, 90).filter((p) => orthographic(p.latDeg, p.lonDeg, 0, 0).visible);
    expect(visible.length).toBeGreaterThan(0);
  });
});
