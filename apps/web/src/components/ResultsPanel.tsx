import type { SimResult } from "../lib/scheduler";

// The JSON import widens `policy` to string, so the panel only needs the numeric fields.
type Metrics = Omit<SimResult, "policy">;

export interface ResultsFile {
  label: string;
  orbitInput: string;
  satelliteCount: number;
  sunlitFraction: number;
  config: {
    hours: number;
    jobCount: number;
    stepSec: number;
    power: { solarW: number; computeW: number };
    jobWindowSteps: number;
  };
  sunlit: Metrics;
  naive: Metrics;
}

const rows: { label: string; key: keyof Metrics; unit: string; digits: number }[] = [
  { label: "Jobs completed", key: "completed", unit: "", digits: 0 },
  { label: "Jobs missed", key: "missed", unit: "", digits: 0 },
  { label: "Battery energy drawn", key: "batteryDrawnWh", unit: "Wh", digits: 1 },
  { label: "Solar energy used", key: "solarUsedWh", unit: "Wh", digits: 1 },
  { label: "Stalled satellite-steps", key: "stalledSatSteps", unit: "", digits: 0 },
];

function fmt(value: number, digits: number): string {
  return value.toFixed(digits);
}

export function ResultsPanel({ results }: { results: ResultsFile }) {
  const { sunlit, naive, config } = results;
  return (
    <section aria-label="Simulated results" style={{ fontSize: 13, lineHeight: 1.5 }}>
      <h2 style={{ fontSize: 15, margin: "0 0 6px" }}>
        Sunlit-aware vs naive <span style={badge}>SIMULATED</span>
      </h2>
      <p style={{ margin: "0 0 8px", color: "#9fb0c8" }}>
        {config.hours} h window, {results.satelliteCount} satellites, {config.jobCount} synthetic jobs,{" "}
        {config.stepSec}-s steps. Sunlit fraction {fmt(results.sunlitFraction * 100, 1)}%.
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={th}>Metric</th>
            <th style={{ ...th, textAlign: "right" }}>Sunlit</th>
            <th style={{ ...th, textAlign: "right" }}>Naive</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td style={td}>{row.label}</td>
              <td style={{ ...td, textAlign: "right" }}>
                {fmt(sunlit[row.key] as number, row.digits)} {row.unit}
              </td>
              <td style={{ ...td, textAlign: "right" }}>
                {fmt(naive[row.key] as number, row.digits)} {row.unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ margin: "8px 0 0", color: "#9fb0c8" }}>
        Missed deadlines: sunlit {sunlit.missed}, naive {naive.missed}. Battery drawn: sunlit{" "}
        {fmt(sunlit.batteryDrawnWh, 1)} Wh, naive {fmt(naive.batteryDrawnWh, 1)} Wh. Naive left{" "}
        {naive.stalledSatSteps} satellite-steps stalled.
      </p>
      <p style={{ margin: "8px 0 0", color: "#6d7d96", fontSize: 12 }}>Source: data/results.json. {results.orbitInput}.</p>
    </section>
  );
}

const badge: React.CSSProperties = {
  marginLeft: 6,
  padding: "1px 6px",
  border: "1px solid #c9a227",
  color: "#c9a227",
  borderRadius: 3,
  fontSize: 11,
  letterSpacing: 0.5,
};
const th: React.CSSProperties = { textAlign: "left", borderBottom: "1px solid #334", padding: "4px 0" };
const td: React.CSSProperties = { padding: "3px 0", borderBottom: "1px solid #1a2233" };
