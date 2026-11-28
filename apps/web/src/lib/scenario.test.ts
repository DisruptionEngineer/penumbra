import { expect, it } from "vitest";
import results from "../../data/results.json";
import snapshot from "../../data/starlink-snapshot.json";
import { buildWindow } from "./comparison";
import { SCENARIO } from "./scenario";

it("buildWindow reproduces the committed results.json exactly", () => {
  const w = buildWindow(snapshot.satellites, SCENARIO);
  expect(w.sunlit).toEqual(results.sunlit);
  expect(w.naive).toEqual(results.naive);
});

it("placements reference valid satellites and jobs", () => {
  const w = buildWindow(snapshot.satellites, SCENARIO);
  const jobIds = new Set(w.jobs.map((j) => j.id));
  expect(w.placements.length).toBeGreaterThanOrEqual(results.sunlit.completed * SCENARIO.jobWorkSteps);
  for (const p of w.placements) {
    expect(p.satIndex).toBeGreaterThanOrEqual(0);
    expect(p.satIndex).toBeLessThan(snapshot.satellites.length);
    expect(jobIds.has(p.jobId)).toBe(true);
    expect(w.sats[p.satIndex].sunlit[p.step]).toBe(true);
  }
});
