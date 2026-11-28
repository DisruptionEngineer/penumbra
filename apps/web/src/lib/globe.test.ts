import { describe, expect, it } from "vitest";
import snapshot from "../../data/starlink-snapshot.json";
import type { Placement } from "./comparison";
import { clamp, inverseOrthographic, jobsForSat, orthographic, placementsAt, sunDot, wrapLon } from "./geo";
import { subpoint, subsolar } from "./globe";
import { toSatrec } from "./orbit";

describe("orthographic projection", () => {
  it("maps the sub-centre point to the origin and marks it visible", () => {
    const p = orthographic(10, 20, 10, 20);
    expect(p.x).toBeCloseTo(0);
    expect(p.y).toBeCloseTo(0);
    expect(p.visible).toBe(true);
  });

  it("maps 90 degrees east on the equator to the right limb", () => {
    const p = orthographic(0, 90, 0, 0);
    expect(p.x).toBeCloseTo(1);
    expect(p.y).toBeCloseTo(0);
    expect(p.visible).toBe(true);
  });

  it("maps the north pole to the top of the disk", () => {
    const p = orthographic(90, 0, 0, 0);
    expect(p.y).toBeCloseTo(1);
    expect(p.visible).toBe(true);
  });

  it("hides points on the far side", () => {
    expect(orthographic(0, 180, 0, 0).visible).toBe(false);
  });

  it("round-trips through the inverse projection", () => {
    for (const [lat, lon] of [[10, 20], [-40, -70], [0, 45], [30, -10]]) {
      const p = orthographic(lat, lon, 0, 0);
      const back = inverseOrthographic(p.x, p.y, 0, 0);
      expect(back).not.toBeNull();
      expect(back!.latDeg).toBeCloseTo(lat, 6);
      expect(back!.lonDeg).toBeCloseTo(lon, 6);
    }
  });

  it("returns null for screen points outside the disk", () => {
    expect(inverseOrthographic(1, 1, 0, 0)).toBeNull();
  });
});

describe("sun direction", () => {
  it("gives +1 at the sub-solar point and -1 at the antipode", () => {
    expect(sunDot(10, 20, 10, 20)).toBeCloseTo(1);
    expect(sunDot(-10, -160, 10, 20)).toBeCloseTo(-1);
  });

  it("puts the sub-solar latitude within the obliquity of the ecliptic", () => {
    const s = subsolar(new Date(Date.UTC(2026, 10, 27, 0, 0, 0)));
    expect(Math.abs(s.latDeg)).toBeLessThan(23.5);
  });

  it("puts the sub-solar point near longitude 0 at 12:00 UTC", () => {
    const s = subsolar(new Date(Date.UTC(2026, 10, 27, 12, 0, 0)));
    expect(Math.abs(s.lonDeg)).toBeLessThan(6);
  });
});

describe("satellite sub-points", () => {
  it("keeps every snapshot satellite in a physical low-Earth-orbit range at the start epoch", () => {
    const start = new Date(Date.UTC(2026, 10, 27, 0, 0, 0));
    for (const tle of snapshot.satellites) {
      const p = subpoint(toSatrec(tle), start);
      expect(p).not.toBeNull();
      // Physical sanity range for LEO, not a constellation assumption.
      expect(p!.altKm).toBeGreaterThan(100);
      expect(p!.altKm).toBeLessThan(2000);
      // A sub-point can never exceed the orbital inclination.
      const inclDeg = Number(tle.line2.slice(8, 16));
      expect(Math.abs(p!.latDeg)).toBeLessThanOrEqual(inclDeg + 1e-6);
    }
  });
});

describe("placement lookups", () => {
  const placements: Placement[] = [
    { step: 2, satIndex: 0, jobId: "a" },
    { step: 2, satIndex: 1, jobId: "b" },
    { step: 3, satIndex: 0, jobId: "c" },
    { step: 4, satIndex: 0, jobId: "a" },
  ];

  it("returns the satellite-to-job map for one step", () => {
    const at2 = placementsAt(placements, 2);
    expect(at2.get(0)).toBe("a");
    expect(at2.get(1)).toBe("b");
    expect(at2.size).toBe(2);
    expect(placementsAt(placements, 9).size).toBe(0);
  });

  it("counts steps per job for one satellite, sorted by job id", () => {
    expect(jobsForSat(placements, 0)).toEqual([
      { jobId: "a", steps: 2 },
      { jobId: "c", steps: 1 },
    ]);
    expect(jobsForSat(placements, 7)).toEqual([]);
  });
});

describe("small helpers", () => {
  it("wraps longitudes into [-180, 180)", () => {
    expect(wrapLon(190)).toBeCloseTo(-170);
    expect(wrapLon(-190)).toBeCloseTo(170);
    expect(wrapLon(180)).toBeCloseTo(-180);
  });

  it("clamps values into a range", () => {
    expect(clamp(2, 0, 1)).toBe(1);
    expect(clamp(-2, 0, 1)).toBe(0);
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });
});
