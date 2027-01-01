import { describe, expect, it } from "vitest";
import model from "../data/model.json" with { type: "json" };
import { capacitySeries, evaluateDispatch } from "./dispatch.js";

describe("dispatch math", () => {
  it("uses the canonical model scenarios", () => {
    const s = model.scenarios.find((x) => x.arrayKw === 300);
    expect(s.fullSunComputeGW).toBe(250);
    expect(s.firmComputeGW).toBeCloseTo(199.496, 2);
    expect(model.fleet.sunlitMeanPct).toBeCloseTo(82.02, 2);
    expect(model.fleet.sunlitMinPct).toBeCloseTo(79.8, 2);
  });

  it("computes capacity series with the annual minimum as firm", () => {
    const c = capacitySeries(model, 300);
    expect(c).toHaveLength(365);
    expect(Math.min(...c)).toBeCloseTo(199.496, 2);
    expect(Math.max(...c)).toBeCloseTo(250 * model.fleet.sunlitMaxPct / 100, 1);
  });

  it("at 300 kW / 175 GW: Penumbra is firm, pinned loses ~31.5 GW average", () => {
    const r = evaluateDispatch(model, 300, 175);
    expect(r.clearsFirm).toBe(true);
    expect(r.headroomGW).toBeCloseTo(24.5, 1);
    expect(r.penumbraAvgGW).toBeCloseTo(175, 1);
    expect(r.penumbraWorstGW).toBeCloseTo(175, 1);
    expect(r.pinnedAvgGW).toBeCloseTo(143.5, 1);
    expect(r.pinnedAvgShortfallGW).toBeCloseTo(31.5, 1);
    expect(r.batteryFeasible).toBe(true);
    expect(r.computeBatteryMassKt250).toBeCloseTo(396.9, 1);
    expect(r.computeBatteryMassKt200).toBeCloseTo(496.1, 1);
    expect(r.computeBatteryLoads250).toBe(3969);
    expect(r.computeBatteryLoads200).toBe(4961);
  });

  it("at 210 kW / 175 GW: the fleet misses a constant 175 GW", () => {
    const r = evaluateDispatch(model, 210, 175);
    expect(r.clearsFirm).toBe(false);
    expect(r.headroomGW).toBeCloseTo(-35.4, 1);
    expect(r.penumbraWorstGW).toBeCloseTo(139.6, 1);
    expect(r.batteryFeasible).toBe(false);
    expect(r.computeBatteryMassKt250).toBeNull();
  });

  it("at 400 kW / 250 GW: firm clears by 16.0 GW only if compute scales", () => {
    const r = evaluateDispatch(model, 400, 250);
    expect(r.clearsFirm).toBe(true);
    expect(r.headroomGW).toBeCloseTo(16.0, 1);
    expect(r.penumbraWorstGW).toBeCloseTo(250, 1);
    expect(r.batteryFeasible).toBe(true);
    const s400 = model.scenarios.find((s) => s.arrayKw === 400);
    expect(s400.capped250FirmComputeGW).toBeCloseTo(199.496, 2);
  });

  it("penumbra never serves more than demand", () => {
    for (const a of [210, 300, 400]) {
      for (const d of [50, 175, 200, 250]) {
        const r = evaluateDispatch(model, a, d);
        expect(r.penumbraAvgGW).toBeLessThanOrEqual(d + 1e-9);
        expect(r.pinnedAvgGW).toBeLessThanOrEqual(d + 1e-9);
      }
    }
  });
});
