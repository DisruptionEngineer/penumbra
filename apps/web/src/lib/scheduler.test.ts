import { describe, expect, it } from "vitest";
import { simulate, type Job, type PowerModel, type SatTrack } from "./scheduler";

const power: PowerModel = {
  stepSec: 60,
  computeW: 60,
  solarW: 60,
  batteryCapWh: 10,
  batteryInitWh: 10,
};
// 60 W for 60 s = 1 Wh per step.

const litAlways = (n: number): boolean[] => Array.from({ length: n }, () => true);
const dark = (n: number): boolean[] => Array.from({ length: n }, () => false);

describe("simulate", () => {
  it("sunlit policy completes jobs without drawing battery when sun covers load", () => {
    const sats: SatTrack[] = [{ name: "A", sunlit: litAlways(10) }];
    const jobs: Job[] = [{ id: "j1", workSteps: 5, releaseStep: 0, deadlineStep: 10 }];
    const r = simulate("sunlit", sats, jobs, power, 10);
    expect(r.completed).toBe(1);
    expect(r.missed).toBe(0);
    expect(r.batteryDrawnWh).toBeCloseTo(0);
    expect(r.solarUsedWh).toBeCloseTo(5);
  });

  it("sunlit policy never assigns work to satellites in eclipse", () => {
    const sats: SatTrack[] = [
      { name: "dark", sunlit: dark(6) },
      { name: "lit", sunlit: litAlways(6) },
    ];
    const jobs: Job[] = [{ id: "j1", workSteps: 3, releaseStep: 0, deadlineStep: 6 }];
    const r = simulate("sunlit", sats, jobs, power, 6);
    expect(r.completed).toBe(1);
    expect(r.batteryDrawnWh).toBeCloseTo(0);
  });

  it("naive policy uses eclipsed satellites and draws battery", () => {
    const sats: SatTrack[] = [{ name: "dark", sunlit: dark(4) }];
    const jobs: Job[] = [{ id: "j1", workSteps: 3, releaseStep: 0, deadlineStep: 4 }];
    const r = simulate("naive", sats, jobs, power, 4);
    expect(r.completed).toBe(1);
    expect(r.batteryDrawnWh).toBeCloseTo(3);
  });

  it("counts a deadline miss when no sunlit satellite is available", () => {
    const sats: SatTrack[] = [{ name: "dark", sunlit: dark(6) }];
    const jobs: Job[] = [{ id: "j1", workSteps: 2, releaseStep: 0, deadlineStep: 3 }];
    const r = simulate("sunlit", sats, jobs, power, 6);
    expect(r.completed).toBe(0);
    expect(r.missed).toBe(1);
  });

  it("respects release steps", () => {
    const sats: SatTrack[] = [{ name: "A", sunlit: litAlways(4) }];
    const jobs: Job[] = [{ id: "j1", workSteps: 2, releaseStep: 3, deadlineStep: 4 }];
    const r = simulate("sunlit", sats, jobs, power, 4);
    expect(r.completed).toBe(0);
    expect(r.missed).toBe(1);
  });

  it("does not let battery exceed its capacity", () => {
    const sats: SatTrack[] = [{ name: "A", sunlit: litAlways(20) }];
    const r = simulate("sunlit", sats, [], power, 20);
    expect(r.completed).toBe(0);
    expect(r.batteryDrawnWh).toBe(0);
  });
});
