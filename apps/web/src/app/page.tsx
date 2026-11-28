import results from "../../data/results.json";

type Policy = {
  policy: string;
  completed: number;
  missed: number;
  batteryDrawnWh: number;
  solarUsedWh: number;
  stalledSatSteps: number;
};

const sunlit = results.sunlit as Policy;
const naive = results.naive as Policy;
const maxBatteryWh = Math.max(sunlit.batteryDrawnWh, naive.batteryDrawnWh, 1);
const maxStalled = Math.max(sunlit.stalledSatSteps, naive.stalledSatSteps, 1);

const rows: { label: string; key: keyof Policy; unit: string; digits: number }[] = [
  { label: "Jobs completed", key: "completed", unit: "", digits: 0 },
  { label: "Deadline misses", key: "missed", unit: "", digits: 0 },
  { label: "Battery energy drawn", key: "batteryDrawnWh", unit: "Wh", digits: 1 },
  { label: "Solar energy used", key: "solarUsedWh", unit: "Wh", digits: 1 },
  { label: "Stalled satellite-steps", key: "stalledSatSteps", unit: "", digits: 0 },
];

function fmt(value: number, digits: number): string {
  return value.toFixed(digits);
}

function Bar({ value, max }: { value: number; max: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div style={{ background: "#eee", height: 12, width: "100%", borderRadius: 2 }}>
      <div style={{ background: "#3b6fb6", height: 12, width: `${pct}%`, borderRadius: 2 }} />
    </div>
  );
}

export default function Page() {
  return (
    <main style={{ maxWidth: 880, margin: "0 auto", padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
      <h1>Penumbra POC</h1>
      <p>
        Power-aware orbital compute scheduler. Orbit data: CelesTrak snapshot TLEs, propagated with
        SGP4 (satellite.js). Scheduling and power figures are <strong>SIMULATED</strong>.
      </p>

      <h2>Sunlit-aware scheduling vs naive baseline</h2>
      <p>
        Label: {results.label}. Window: {results.config.hours} h from a fixed start, {results.satelliteCount}{" "}
        satellites, {results.config.jobCount} synthetic jobs, {results.config.stepSec}-second steps.
        Sunlit fraction of satellite-steps: {fmt(results.sunlitFraction * 100, 1)}%.
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", borderBottom: "1px solid #999" }}>Metric (SIMULATED)</th>
            <th style={{ textAlign: "right", borderBottom: "1px solid #999" }}>Sunlit-aware</th>
            <th style={{ textAlign: "right", borderBottom: "1px solid #999" }}>Naive</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td style={{ padding: "4px 0" }}>{row.label}</td>
              <td style={{ textAlign: "right" }}>
                {fmt(sunlit[row.key] as number, row.digits)} {row.unit}
              </td>
              <td style={{ textAlign: "right" }}>
                {fmt(naive[row.key] as number, row.digits)} {row.unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Battery energy drawn (SIMULATED, Wh)</h3>
      <p>Sunlit-aware: {fmt(sunlit.batteryDrawnWh, 1)} Wh</p>
      <Bar value={sunlit.batteryDrawnWh} max={maxBatteryWh} />
      <p>Naive: {fmt(naive.batteryDrawnWh, 1)} Wh</p>
      <Bar value={naive.batteryDrawnWh} max={maxBatteryWh} />

      <h3>Stalled satellite-steps (SIMULATED)</h3>
      <p>Sunlit-aware: {sunlit.stalledSatSteps}</p>
      <Bar value={sunlit.stalledSatSteps} max={maxStalled} />
      <p>Naive: {naive.stalledSatSteps}</p>
      <Bar value={naive.stalledSatSteps} max={maxStalled} />

      <h3>Reading the deadline result</h3>
      <p>
        Both policies miss 0 deadlines in this run. Each sunlit satellite receives{" "}
        {results.config.power.solarW} W against a {results.config.power.computeW} W load, and the workload
        leaves slack in each {results.config.jobWindowSteps}-step job window. The metric is therefore
        not discriminating at this load; it is reported as produced by the simulation, not tuned.
      </p>

      <p style={{ color: "#555", fontSize: "0.9rem" }}>
        All figures on this page are SIMULATED, derived from {`data/results.json`}. Orbit inputs: CelesTrak
        snapshot TLEs, SGP4 via satellite.js.
      </p>
    </main>
  );
}
