// Policy comparison math for the Dispatch Lab. Pure functions over model.json.
// Everything here is SIMULATED.

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Capacity at each day of 2027 for an array size, in GW, assuming sun-aware dispatch. */
export function capacitySeries(model, arrayKw) {
  const s = model.scenarios.find((x) => x.arrayKw === arrayKw);
  if (!s) throw new RangeError(`no scenario for ${arrayKw} kW`);
  return model.daily.fleetSunlitPct.map((pct) => (pct / 100) * s.fullSunComputeGW);
}

/**
 * Compare Penumbra's global sun-aware dispatch with a pinned-to-orbit fleet.
 *
 * Penumbra: a job can run on any sunlit satellite. The fleet's served load at time t is
 * min(demand, capacity(t)).
 *
 * Pinned: each satellite keeps an equal 1/1,000,000 share of the demand and can only run
 * when its own orbit is sunlit. Fleet served at time t is min(demand, full-sun capacity)
 * × sunlit fraction.
 *
 * Both are battery-free for compute. This is a planning model, not an operational SLA.
 */
export function evaluateDispatch(model, arrayKw, demandGw) {
  const sc = model.scenarios.find((x) => x.arrayKw === arrayKw);
  if (!sc) throw new RangeError(`no scenario for ${arrayKw} kW`);
  const sf = model.daily.fleetSunlitPct.map((p) => p / 100);
  const cap = capacitySeries(model, arrayKw);
  const d = demandGw;

  const penumbraServed = cap.map((c) => Math.min(d, c));
  const pinnedServed = sf.map((s) => s * Math.min(d, sc.fullSunComputeGW));

  const penumbraAvg = mean(penumbraServed);
  const penumbraWorst = Math.min(d, sc.firmComputeGW);
  const pinnedAvg = mean(pinnedServed);
  const pinnedWorst = Math.min(...pinnedServed);

  const batteryFeasible = d <= sc.avgComputeGW;
  const scale = d / model.battery.demandGw;
  const batteryMassKt250 = batteryFeasible ? model.battery.massAt250Kt * scale : null;
  const batteryMassKt200 = batteryFeasible ? model.battery.massAt200Kt * scale : null;
  const batteryLoads250 = batteryFeasible ? Math.round(model.battery.starshipLoadsAt250 * scale) : null;
  const batteryLoads200 = batteryFeasible ? Math.round(model.battery.starshipLoadsAt200 * scale) : null;

  return {
    arrayKw,
    demandGw: d,
    fullSunGW: sc.fullSunComputeGW,
    avgCapacityGW: sc.avgComputeGW,
    firmCapacityGW: sc.firmComputeGW,
    clearsFirm: d <= sc.firmComputeGW,
    headroomGW: sc.firmComputeGW - d,
    shortfallGW: Math.max(0, d - sc.firmComputeGW),

    penumbraAvgGW: penumbraAvg,
    penumbraWorstGW: penumbraWorst,
    penumbraAvgShortfallGW: Math.max(0, d - penumbraAvg),
    penumbraWorstShortfallGW: Math.max(0, d - sc.firmComputeGW),
    penumbraShortfallDays: cap.filter((c) => c < d).length,

    pinnedAvgGW: pinnedAvg,
    pinnedWorstGW: pinnedWorst,
    pinnedAvgShortfallGW: Math.max(0, d - pinnedAvg),
    pinnedWorstShortfallGW: Math.max(0, d - pinnedWorst),
    pinnedShortfallDays: sf.filter((s) => s * Math.min(d, sc.fullSunComputeGW) < d).length,

    computeBatteryMassKt250: batteryMassKt250,
    computeBatteryMassKt200: batteryMassKt200,
    computeBatteryLoads250: batteryLoads250,
    computeBatteryLoads200: batteryLoads200,
    batteryFeasible,
    batteryNote: batteryFeasible
      ? "Pinned with batteries can close the eclipse gap; mass is a pack-level illustration."
      : "Pinned with batteries is not energy-feasible at this load: the fleet's mean sunlight is below the demand.",
  };
}

export function pct(value) {
  return `${value.toFixed(1)}%`;
}

export function gw(value, digits = 1) {
  return `${value.toFixed(digits)} GW`;
}
