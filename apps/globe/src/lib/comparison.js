// Comparison numbers for the results panel. The values are read from data/results.json
// (copied from apps/web/data/results.json) and displayed as-is. Nothing is recomputed here.
// Every value is SIMULATED.

/**
 * @param {object} results parsed results.json
 * @returns {{label:string, rows:{key:string,label:string,value:number,unit:string,digits:number}[], notes:string[], source:string}}
 */
export function comparisonView(results) {
  const { sunlit, naive, config } = results;
  const rows = [
    { key: "completed", label: "Jobs completed", unit: "", digits: 0 },
    { key: "missed", label: "Jobs missed", unit: "", digits: 0 },
    { key: "batteryDrawnWh", label: "Battery energy drawn", unit: "Wh", digits: 1 },
    { key: "solarUsedWh", label: "Solar energy used", unit: "Wh", digits: 1 },
    { key: "stalledSatSteps", label: "Stalled satellite-steps", unit: "", digits: 0 },
  ].map((r) => ({ ...r, sunlit: sunlit[r.key], naive: naive[r.key] }));
  return {
    label: results.label,
    header: `${config.hours} h window, ${results.satelliteCount} satellites, ${config.jobCount} synthetic jobs, ${config.stepSec}-s steps. Sunlit fraction ${(results.sunlitFraction * 100).toFixed(1)}%.`,
    rows,
    notes: [
      `Missed deadlines: sunlit ${sunlit.missed}, naive ${naive.missed}. Battery drawn: sunlit ${sunlit.batteryDrawnWh.toFixed(1)} Wh, naive ${naive.batteryDrawnWh.toFixed(1)} Wh. Naive left ${naive.stalledSatSteps} satellite-steps stalled.`,
    ],
    source: `Source: data/results.json. ${results.orbitInput}.`,
  };
}
