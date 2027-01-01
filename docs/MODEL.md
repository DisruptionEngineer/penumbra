# Penumbra model & assumptions

This is the repo mirror of the public `/method` section. The canonical orbit
engine is `research/orbit-audit/orbit_audit.py`; its full audit is in
`research/orbit-audit/REPORT.md`. `apps/globe/scripts/build-model.mjs` turns the
audit outputs into `apps/globe/src/data/model.json`, which the page imports.
Everything fleet-related is **SIMULATED**.

## Inputs

- **Order:** FCC DA 26-1384, released 28 Dec 2026 — a reissue of DA 26-1273
  (25 Nov 2026). Six nominal shells, 1,000,000 cap and milestone dates are
  unchanged. Cite DA 26-1384 as current. Source:
  https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf
- **Six nominal shells:** 550–568 km / 26–32°; 565–585 km / 97.7°;
  686–718 km / 30°; 707–744 km / 97.2°; 946–978 km / 30°; 967–1002 km / 99.4°.
- **Allocation:** 83,414 / 83,414 / 206,411 / 206,411 / 210,175 / 210,175
  (sum 1,000,000). This is the Pallotta (arXiv:2612.18584) model allocation,
  proportional to the per-shell maxima in SpaceX's May 29 2026 FCC letter. Those
  maxima sum to 1,198,120, above the FCC's 1,000,000 cap; the allocation is not
  an FCC or SpaceX deployment plan.
- **Design:** 210 kW solar array; 250 W/m²; 175 kW average / 250 kW peak compute;
  75 kW/ton; 160 m² radiator; 75 m span; SpaceX Starmind page (accessed
  31 Dec 2026). Musk's 30 Dec X post mentions “~300 kW ... maybe 400 kW” of solar.
  It is a hedged reply, not a filed design change.
- **Compute yield:** 175/210 = 83.33%, held constant for 210/300/400 kW.

## Orbit model

- Circular orbits at shell mid-altitudes (559, 575, 702, 725.5, 962, 984.5 km).
- 2027 Sun from a low-precision Meeus ephemeris; mean-Sun RA for local-time
  offsets; equation of time included; 10-minute sampling across all 365 days.
- 30° shells: 720 uniformly spaced node longitudes. Sun-synchronous shells:
  06:00 / 18:00 anchors with continuous uniform ±10° LTAN spread (21 offsets per
  anchor), plus small J2 drift for Shells 02 and 06. SpaceX has not published
  exact local times.
- Shell 04: order lists 97.2°. The sun-synchronous inclination at 725.5 km is
  98.263°; the base case corrects to that. A literal 97.2° read drifts ~3.1 hours
  of local time per year and is tested in the sensitivity.
- Cylindrical Earth shadow, R⊕ = 6,371 km. Conical-umbra check raises fleet mean
  by ~0.17 pp; not used.

## Definitions

- **Full-sun compute** = array kW × (175/210) × 1,000,000.
- **Average capacity** = annual-mean fleet sunlit fraction × full-sun compute.
- **Firm / worst-day capacity** = minimum 2027 fleet sunlit fraction × full-sun
  compute (worst-day mean 21 Dec 2027 = 79.798%; instantaneous minimum same to
  <0.001 pp). Assumes globally routable, deferrable jobs, zero compute battery,
  no thermal/link/availability losses. A planning envelope, not an SLA.
- **Pinned to orbit** (lab comparison): each satellite keeps its equal share of
  demand and can only compute in its own sunlight; at 300 kW / 175 GW the pinned
  fleet averages 143.5 GW served vs 175.0 GW for sun-aware dispatch.
- **400 kW caveat:** uncapped 400 kW assumes compute scales with solar at the
  175:210 yield (333.3 kW compute/sat, above the published 250 kW peak). With the
  250 kW compute ceiling, 400 kW cancels out to the same 199.5 GW firm as 300 kW.

## Results (2027, SIMULATED)

| Quantity | 210 kW | 300 kW | 400 kW* |
|---|---:|---:|---:|
| Full-sun compute | 175.0 GW | 250.0 GW | 333.3 GW |
| Annual mean compute | 143.5 GW | 205.1 GW | 273.4 GW |
| Worst-day (“firm”) compute | 139.6 GW | 199.5 GW | 266.0 GW |
| Headroom vs 175 GW | −35.4 GW | +24.5 GW | +91.0 GW |
| Headroom vs 250 GW | −110.4 GW | −50.5 GW | +16.0 GW |

\*uncapped; 250 kW compute ceiling: 400 kW → 199.5 GW firm.

- Fleet sunlit: **82.0% mean**, **79.8% worst day (21 Dec 2027)**, 83.4% best
  (16 Aug 2027).
- 30° shells: 64.60 / 66.37 / 69.00% mean; modeled dawn–dusk SSO: 94.93 / 96.39 /
  98.10%.
- 210 → 300 kW adds 59.8 GW firm. 300 → 400 kW adds 66.5 GW firm only if compute
  scales; otherwise 0.
- Sensitivity (Shell 04 literal 97.2°, drifting from a dawn–dusk start): fleet
  mean 80.05%, worst-day 75.52%; 300 kW firm 188.8 GW; 400 kW firm 251.7 GW
  (uncapped). Both still clear 175 / 250 GW respectively.

### Compute-battery illustration

Holding **175 kW per satellite** through each satellite's own worst 2027 eclipse
across all 1,000,000 satellites: 79.38 GWh usable / 99.22 GWh nameplate; at 80%
usable depth of discharge and pack-level 200–250 Wh/kg → **496.1 kt at 200 Wh/kg**
and **396.9 kt at 250 Wh/kg**; about **4,961 / 3,969** Starship-class payloads at
an assumed 100 t. Pack only; no bus, thermal, aging or discharge-efficiency
margin. This is a thought experiment, not a design recommendation. At 250 kW
continuous through eclipse the energy is 1.4286× higher.

## What is not modelled

Thermal transients/radiator view factors, array degradation, radiation, laser
topology/latency, ground downlinks, failures, survival loads, cost, mass,
battery cycle life, demand forecast, deployment schedule. Mass is a separate
constraint: at SpaceX's published 75 kW/ton, 300 kW solar implies ~4.0 t (right
at the <4,000 kg envelope in its 16 Sep 2026 FCC letter); 300 kW at 250 W/m²
needs ~1,200 m² (inside the <1,500 m² envelope), while 400 kW needs ~1,600 m²
(outside it absent better cells). 75 kW/ton's denominator is not defined by
SpaceX. This is an energy-capacity analysis, not an engineering design review.

## Prior work

Sunlight-aware scheduling is not new: PHOENIX (arXiv:2407.07337), Helios (IEEE
ICC 2026), ORBIT (arXiv:2612.13674). Penumbra contributes an audit-friendly,
public-data fleet-capacity model and readable policy comparison, not the idea.

## Reproduce

```bash
python3 research/orbit-audit/orbit_audit.py
cd apps/globe && node scripts/build-model.mjs && npm test
```

Full citations and verification notes: `research/facts.md`,
`research/orbit-audit/REPORT.md`, and the page's Sources section.
