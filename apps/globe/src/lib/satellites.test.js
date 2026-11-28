import { describe, expect, it } from "vitest";
import snapshot from "../data/starlink-snapshot.json";
import { loadSatrecs, propagate, propagateAll, sunlitAt } from "./satellites.js";
import { sunPositionEci } from "./sun.js";

describe("satellites", () => {
  const records = loadSatrecs(snapshot);
  const date = new Date("2026-11-28T12:00:00Z");

  it("parses the CelesTrak snapshot", () => {
    expect(records.length).toBeGreaterThan(0);
    expect(records[0].name).toMatch(/\S/);
  });

  it("propagates to plausible LEO geodetic coordinates", () => {
    const p = propagate(records[0], date);
    expect(p).not.toBeNull();
    expect(p.lat).toBeGreaterThanOrEqual(-90);
    expect(p.lat).toBeLessThanOrEqual(90);
    expect(p.lon).toBeGreaterThanOrEqual(-180);
    expect(p.lon).toBeLessThanOrEqual(180);
    expect(p.altKm).toBeGreaterThan(200);
    expect(p.altKm).toBeLessThan(2000);
  });

  it("reports a boolean sunlit state for every satellite", () => {
    const all = propagateAll(records, date);
    expect(all.length).toBe(records.length);
    for (const p of all) expect(typeof p.sunlit).toBe("boolean");
  });

  it("marks a satellite sunlit on the sun side and in eclipse behind the Earth", () => {
    const sunDate = new Date("2026-03-20T12:00:00Z");
    const sun = sunPositionEci(sunDate);
    const unit = Math.hypot(sun.x, sun.y, sun.z);
    const toward = { x: (sun.x / unit) * 7000, y: (sun.y / unit) * 7000, z: (sun.z / unit) * 7000 };
    const away = { x: -toward.x, y: -toward.y, z: -toward.z };
    expect(sunlitAt(toward, sunDate)).toBe(true);
    expect(sunlitAt(away, sunDate)).toBe(false);
  });
});
