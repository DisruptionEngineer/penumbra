import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import snapshot from "../../data/starlink-snapshot.json";
import { runComparison, type ComparisonConfig } from "./comparison";

// Writes data/results.json when REPORT=1. Skipped in normal test runs.
it.skipIf(process.env.REPORT !== "1")("writes simulated comparison results", () => {
  const cfg: ComparisonConfig = {
    startMs: Date.UTC(2026, 10, 27, 0, 0, 0),
    stepSec: 60,
    hours: 6,
    jobCount: 40,
    jobWorkSteps: 10,
    jobWindowSteps: 60,
    power: { stepSec: 60, computeW: 400, solarW: 500, batteryCapWh: 200, batteryInitWh: 100 },
  };
  const out = runComparison(snapshot.satellites, cfg);
  writeFileSync(
    join(process.cwd(), "data", "results.json"),
    JSON.stringify(
      {
        label: "SIMULATED",
        orbitInput: "CelesTrak snapshot TLEs, SGP4 propagation (satellite.js)",
        ...out,
      },
      null,
      2,
    ),
  );
});
