import type { ComparisonConfig } from "./comparison";

/** The single scenario behind data/results.json and the globe page. */
export const SCENARIO: ComparisonConfig = {
  startMs: Date.UTC(2026, 10, 27, 0, 0, 0),
  stepSec: 60,
  hours: 6,
  jobCount: 40,
  jobWorkSteps: 10,
  jobWindowSteps: 60,
  power: { stepSec: 60, computeW: 400, solarW: 500, batteryCapWh: 200, batteryInitWh: 100 },
};
