import { describe, expect, it } from "vitest";
import { isInEclipse, subSolarPoint, sunPositionEci } from "./sun.js";

describe("sun position", () => {
  it("puts the sub-solar point near lat 0 at the March equinox", () => {
    const p = subSolarPoint(new Date("2026-03-20T12:00:00Z"));
    expect(Math.abs(p.lat)).toBeLessThan(1);
  });

  it("puts the sub-solar point near lon 0 at local noon UTC on the equinox", () => {
    const p = subSolarPoint(new Date("2026-03-20T12:00:00Z"));
    expect(Math.abs(p.lon)).toBeLessThan(5);
  });

  it("is about 1 AU from Earth", () => {
    const s = sunPositionEci(new Date("2026-06-01T00:00:00Z"));
    const au = Math.hypot(s.x, s.y, s.z) / 149597870.7;
    expect(au).toBeGreaterThan(0.98);
    expect(au).toBeLessThan(1.02);
  });
});

describe("isInEclipse", () => {
  const sun = { x: 149597870.7, y: 0, z: 0 };

  it("is lit on the sunward side", () => {
    expect(isInEclipse({ x: 7000, y: 0, z: 0 }, sun)).toBe(false);
  });

  it("is in shadow directly behind the Earth", () => {
    expect(isInEclipse({ x: -7000, y: 0, z: 0 }, sun)).toBe(true);
  });

  it("is lit behind the Earth but outside its shadow cylinder", () => {
    expect(isInEclipse({ x: -7000, y: 7000, z: 0 }, sun)).toBe(false);
  });
});
