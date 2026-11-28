"use client";

import type { PowerAssumptions, ProjectedMetrics } from "../lib/extrapolate";

interface Props {
  count: number;
  metrics: ProjectedMetrics;
  power: PowerAssumptions;
}

/** Extrapolation panel. Every figure is SIMULATED/PROJECTED from explicit formulas, not tracked. */
export function ProjectedPanel({ count, metrics, power }: Props) {
  const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
  return (
    <section data-testid="projected-panel" style={{ fontSize: 13, lineHeight: 1.6 }}>
      <div style={{ color: "#c9a227", fontWeight: 600 }} data-testid="projected-label">
        PROJECTED, not tracked
      </div>
      <div>Satellites: {count.toLocaleString("en-US")} (synthetic shells, seeded)</div>
      <div>Eclipse fraction: {pct(metrics.eclipseFraction)} · Sunlit: {pct(metrics.sunlitFraction)}</div>
      <div>Sunlit satellites at a random instant: {Math.round(metrics.litSatellites).toLocaleString("en-US")}</div>
      <div>Solar-powered compute: {metrics.solarComputeMw.toFixed(2)} MW</div>
      <div>Battery-only design draw: {metrics.naiveBatteryDrawMw.toFixed(2)} MW</div>
      <div>
        Battery-only stalls: {Math.round(metrics.stalledSatellites).toLocaleString("en-US")} ({pct(metrics.stalledFraction)})
      </div>
      <div style={{ color: "#9fb0c8", fontSize: 12, marginTop: 4 }}>
        Assumptions (not sourced): solar {power.solarKwPerSat} kW/sat, compute {power.computeKwPerSat} kW/sat, battery{" "}
        {power.batteryKwhPerSat} kWh/sat.
      </div>
    </section>
  );
}
