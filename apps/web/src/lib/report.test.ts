import { it } from "vitest";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import snapshot from "../../data/starlink-snapshot.json";
import { runComparison } from "./comparison";
import { SCENARIO } from "./scenario";

// Writes data/results.json when REPORT=1. Skipped in normal test runs.
it.skipIf(process.env.REPORT !== "1")("writes simulated comparison results", () => {
  const cfg = SCENARIO;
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
