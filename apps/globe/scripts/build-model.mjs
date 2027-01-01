// Builds src/data/model.json from the canonical orbit audit in research/orbit-audit/.
//
// Canonical orbit engine: research/orbit-audit/orbit_audit.py (Python/NumPy).
// Run: python3 research/orbit-audit/orbit_audit.py
// Then: node scripts/build-model.mjs
//
// Everything here is SIMULATED / PROJECTED. No number is an orbital measurement or a
// SpaceX forecast.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SHELLS } from "../src/lib/starmind-model.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const auditDir = resolve(root, "research/orbit-audit/outputs");
const outPath = resolve(here, "../src/data/model.json");

const audit = JSON.parse(readFileSync(resolve(auditDir, "results.json"), "utf8"));
const dailyCsv = readFileSync(resolve(auditDir, "daily_fleet_2027.csv"), "utf8").trim().split(/\r?\n/);
const header = dailyCsv[0].split(",");
const dailyRows = dailyCsv.slice(1).map((line) => {
  const cells = line.split(",");
  return Object.fromEntries(header.map((h, i) => [h, cells[i]]));
});

const round = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const pct = (x, n = 2) => round(x * 100, n);
const baseline = audit.baseline;
const fleet = baseline.fleet;
const daily = dailyRows.map((r) => pct(Number(r.fleet_mean), 4));

const shellStats = SHELLS.map((meta, index) => {
  const id = String(index + 1);
  const ps = baseline.per_shell[id];
  const bs = audit.battery.baseline_per_shell.find((s) => String(s.shell) === id);
  return {
    ...meta,
    sunlitMeanPct: pct(ps.mean),
    sunlitMinPct: pct(ps.worst_day_mean),
    sunlitMaxPct: pct(ps.best_day_mean),
    worstSingleSunlitPct: pct(1 - bs.worst_eclipse_fraction),
    periodMin: round(bs.period_min, 1),
    worstEclipseMin: round(bs.worst_eclipse_min, 1),
    batteryUsableKwh175: round(bs.usable_175_kwh, 1),
    batteryKwh175: round(bs.nameplate_175_kwh, 1),
    batteryKg200: round((bs.nameplate_175_kwh * 1000) / 200, 0),
    batteryKg250: round((bs.nameplate_175_kwh * 1000) / 250, 0),
  };
});

const uncapped = audit.power.rows.filter((r) => !r.compute_peak_capped_250);
const capped400 = audit.power.rows.find((r) => r.array_kw === 400 && r.compute_peak_capped_250);
const scenarios = [210, 300, 400].map((arrayKw) => {
  const row = uncapped.find((r) => r.array_kw === arrayKw);
  if (!row) throw new Error(`missing scenario ${arrayKw}`);
  const fullSunComputeGW = arrayKw * audit.power.eta;
  return {
    arrayKw,
    totalSolarGW: arrayKw,
    fullSunComputeGW: round(fullSunComputeGW, 3),
    avgComputeGW: round(row.avg_compute_gw, 3),
    firmComputeGW: round(row.firm_compute_gw, 3),
    clears175: row.closes_175_constant,
    clears250: row.firm_compute_gw >= 250,
    capped250FirmComputeGW:
      arrayKw === 400 && capped400 ? round(capped400.firm_compute_gw, 3) : null,
  };
});

const lib = audit.scenarios.literal_drift.fleet;
const literal = {
  label: "Shell 4 literal 97.2°, starting at dawn–dusk and drifting through 2027",
  meanPct: pct(lib.mean),
  minPct: pct(lib.worst_day_mean),
  worstDay: lib.worst_day,
  firm300Gw: round(lib.worst_day_mean * 300 * audit.power.eta, 1),
  avg300Gw: round(lib.mean * 300 * audit.power.eta, 1),
  firm400Gw: round(lib.worst_day_mean * 400 * audit.power.eta, 1),
  clears175At300: lib.worst_day_mean * 300 * audit.power.eta >= 175,
  clears250At400: lib.worst_day_mean * 400 * audit.power.eta >= 250,
};

const model = {
  label: "SIMULATED",
  generated: new Date().toISOString(),
  orbitYear: 2027,
  totalSatellites: 1_000_000,
  countBasis:
    "Per-shell allocation from Pallotta (2026), arXiv:2612.18584: 1,000,000 authorized satellites allocated in proportion to SpaceX's filed per-shell maxima. Counts are a model allocation, not an FCC figure.",
  computeYield: round(audit.power.eta, 4),
  sourceOrder: {
    current: "FCC DA 26-1384 (Dec 28, 2026), reissue of DA 26-1273 (Nov 25, 2026)",
    note: "Six nominal shells and the 1,000,000 total are unchanged. DA 26-1384 rescinds and reissues DA 26-1273.",
  },
  assumptions: [
    "2027 Sun geometry from a Meeus ephemeris; mean-Sun RA used for local-time offsets; equation of time included. 10-minute sampling through the year.",
    "Circular orbits at shell mid-altitude. 30° shells: 720 uniformly spaced node longitudes. Sun-synchronous shells: 06:00/18:00 anchors with continuous uniform ±10° LTAN spread; small J2 drift included for Shells 2 and 6. Shell 4 is corrected to its sun-synchronous inclination (98.263°).",
    "Cylindrical Earth shadow with R_E = 6371 km. A conical-umbra check raises the fleet mean by ~0.17 pp; the cylindrical baseline is used.",
    "Compute yield 175/210 = 83.3%, held constant for 210 / 300 / 400 kW. The 400 kW scenario assumes compute scales with array size; with a 250 kW compute ceiling, 400 kW is identical to 300 kW.",
    "Firm = minimum 2027 routable sunlit capacity at that yield. Assumes perfect global routing, zero compute battery, and no thermal, link, or availability losses.",
    "Battery illustration: each satellite holds 175 kW through its own worst 2027 eclipse; 80% usable depth of discharge; pack-level 200–250 Wh/kg; 100 t Starship payload; pack only, no bus/thermal/aging margin.",
  ],
  daily: {
    dates: dailyRows.map((r) => r.date),
    fleetSunlitPct: daily,
  },
  fleet: {
    sunlitMeanPct: pct(fleet.mean),
    sunlitMinPct: pct(fleet.worst_day_mean),
    sunlitMaxPct: pct(fleet.best_day_mean),
    sunlitMinDate: fleet.worst_day,
    sunlitMaxDate: fleet.best_day,
    instantMinPct: pct(fleet.inst_min),
  },
  shells: shellStats,
  scenarios,
  battery: {
    demandGw: 175,
    dodUsable: audit.battery.dod_usable,
    specificEnergyWhPerKg: audit.battery.spec_wh_per_kg,
    usableGwh: round(audit.battery.fleet.spec_200.worst_175.usable_175_gwh, 2),
    nameplateGwh: round(audit.battery.fleet.spec_200.worst_175.nameplate_175_gwh, 2),
    massAt200Kt: round(audit.battery.fleet.spec_200.worst_175.mass_175_t / 1000, 1),
    massAt250Kt: round(audit.battery.fleet.spec_250.worst_175.mass_175_t / 1000, 1),
    starshipLoadsAt200: Math.round(audit.battery.fleet.spec_200.worst_175.starship_100t_175),
    starshipLoadsAt250: Math.round(audit.battery.fleet.spec_250.worst_175.starship_100t_175),
    note: "Pack only, nameplate at 80% usable DoD; excludes bus, array, radiator, thermal, discharge-efficiency and cycle-life margin beyond DoD.",
  },
  sensitivity: {
    shell4Literal: literal,
  },
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(model, null, 2) + "\n");
console.log(`wrote ${outPath}`);
console.log("fleet", model.fleet);
console.log("scenarios", model.scenarios);
console.log("battery", model.battery);
console.log("sensitivity", model.sensitivity);
