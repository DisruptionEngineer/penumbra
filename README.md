# Penumbra — the orbital dispatch brief

**Live:** https://penumbra-web.vercel.app
**Source:** https://github.com/DisruptionEngineer/penumbra

An interactive, reproducible briefing on power-aware scheduling for SpaceX's
Starmind orbital-compute constellation. It models all 1,000,000 FCC-authorized
satellites across the six nominal Starmind shells against 2027 sun geometry.

The central question: if the fleet can move latency-tolerant work to sunlit
satellites, how much compute can it actually promise without compute batteries?
And how much does Elon Musk's 30 Dec 2026 “~300 kW of solar per satellite, maybe
400 kW” hint buy?

**Every fleet number is SIMULATED. Nothing here is measured on orbit, a SpaceX
forecast, or an operational SLA.** The page labels model output and cites the
sources for the non-modelled facts.

## Headline numbers (SIMULATED, 2027 sun geometry)

| Array per satellite | Mean fleet compute | Worst-day (“firm”) compute |
|---:|---:|---:|
| 210 kW | 143.5 GW | 139.6 GW |
| 300 kW | 205.1 GW | 199.5 GW |
| 400 kW* | 273.4 GW | 266.0 GW |

\*400 kW assumes the compute payload scales with solar at the design's 175:210
yield. With the published 250 kW compute ceiling, 400 kW is identical to
300 kW: 199.5 GW firm.

- Fleet sunlit fraction: **82.0% mean**, **79.8% worst day** (21 Dec 2027).
- The three ~30° shells are sunlit 64.6–69.0% of the year; the modeled dawn–dusk
  sun-synchronous shells 94.9–98.1%.
- A constant 175 GW load clears at 300 kW by **24.5 GW**; at 210 kW it is short
  by **35.4 GW**.
- A pinned-to-orbit fleet that holds 175 kW per satellite through its own worst
  eclipse would need **397–496 kt of compute packs** (80% usable DoD, 200–250
  Wh/kg, pack only) — about **3,969–4,961** 100 t Starship payloads. Sun-aware
  dispatch needs none of that compute storage.

Read the full definitions, assumption ledger, 97.2° sensitivity, and source list
on the page at `#method`. `docs/MODEL.md` mirrors the method in the repo.

## What is in this repo

- `apps/globe` — the current Penumbra site: Vite + Vue 3 + CesiumJS, plus the
  interactive dispatch lab. Built from `src/data/model.json`.
- `research/orbit-audit` — the canonical orbital engine and its report.
  `orbit_audit.py` computes sunlit fractions, fleet capacity scenarios and the
  battery illustration. `REPORT.md` records the audit, validation and limits.
- `research/facts.md` — launch factbook, sources, conflicts and prior work.
- `research/outreach.md` — launch copy (drafts; inspect before reuse).
- `apps/web` — the original 16-satellite, 6-hour POC (historical). Its old
  0 Wh vs 633 Wh toy results are superseded and must not be mixed with the new
  fleet numbers.
- `docs/RESEARCH.md`, `docs/SCALING.md`, `docs/UI.md`, `marketing/` — earlier
  project notes from 27–28 Nov 2026. Historical; keep for lineage.

## Reproduce

From `apps/globe`:

```bash
npm install
npm test
npm run build
npm run preview
```

Rebuild the canonical model data:

```bash
# from the repo root
python3 research/orbit-audit/orbit_audit.py
cd apps/globe && node scripts/build-model.mjs
```

`build-model.mjs` reads `research/orbit-audit/outputs/results.json` and
`daily_fleet_2027.csv`, then writes `src/data/model.json` (and `public/model.json`
on build). Requires Python 3 + NumPy for the orbit engine; the web app itself
has no Python dependency.

## Model in one paragraph

Circular orbits at the shell mid-altitudes. 2027 Sun from a Meeus ephemeris
(mean-Sun RA for local-time offsets; equation of time included). 10-minute grid
over the year. 30° shells: nodes uniform in longitude (720 samples).
Sun-synchronous shells: 06:00/18:00 anchors with a continuous uniform ±10°
local-time spread and small J2 drift; Shell 04 is corrected from the order's
97.2° to its sun-synchronous inclination of 98.263° (literal reading tested in
sensitivity). Cylindrical Earth shadow, R⊕ = 6,371 km. Compute yield = 175 kW
average compute / 210 kW array = 83.3%, held for 300 and 400 kW. “Firm” = the
minimum 2027 fleet sunlit capacity at that yield, assuming perfect global
routing, deferrable jobs and zero compute battery draw.

Not modelled: thermal transients/radiators, array degradation, radiation,
ISR/link budget, ground downlinks, failures, survival loads, cost, mass, demand
forecast, deployment schedule. See `docs/MODEL.md`.

## Sources (short list)

1. FCC DA 26-1384 (28 Dec 2026; reissue of DA 26-1273), Starmind order:
   https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf
2. P. Pallotta, arXiv:2612.18584 (per-shell allocation and SSO plane scenarios):
   https://arxiv.org/abs/2612.18584
3. SpaceX, *Starmind*: https://www.spacex.com/spacexsi/starmind
4. Elon Musk, X post, 30 Dec 2026:
   https://x.com/elonmusk/status/2138277535976931511
5. RCRTech, *Nvidia unveils Kyber Galaxy...*:
   https://rcrtech.com/semiconductor-news/nvidia-kyber-galaxy-space-qualified-ai/
6. SpaceX letter to FCC (16 Sep 2026, mass/area envelope):
   https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/a81df57a93db4f10ac9c39bfa8373c08

Prior work on sunlight-aware scheduling includes PHOENIX (arXiv:2407.07337),
Helios (IEEE ICC 2026) and ORBIT (arXiv:2612.13674). Penumbra is an open,
audit-friendly fleet-capacity policy model, not the invention of that idea.

---

Penumbra is an independent project by Derek Mattson / BuildUseful. Not
affiliated with SpaceX or X. Starmind, Starlink and NVIDIA Kyber Galaxy are
marks of their owners. All fleet figures are SIMULATED, not measurements.
