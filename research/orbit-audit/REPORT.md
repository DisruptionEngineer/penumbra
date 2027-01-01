# Orbit audit: sunlight, firm compute and eclipse batteries for the modelled Starmind constellation

**Label: SIMULATED / PROJECTED.** This is a model calculation, not a measurement, not operator data, and not a SpaceX or FCC statement. The 1,000,000-satellite constellation does not exist in 2027 — the FCC milestone schedule runs to 2040 — so "2027" here is a solar-geometry year applied to a hypothetical full constellation.

- Audit date: 2026-12-31
- Author: orbit-auditor (independent; no production app code touched)
- Main model: [`orbit_audit.py`](orbit_audit.py); independent checks: [`validate.py`](validate.py)
- Outputs: [`outputs/results.json`](outputs/results.json), CSV tables in [`outputs/`](outputs/), [`outputs/validation.json`](outputs/validation.json)
- Re-run: `python3 orbit_audit.py && python3 validate.py` (Python 3.9, numpy only)

---

## 0. Executive summary (canonical numbers)

**Baseline** — six nominal FCC shells, 1,000,000 satellites, 2027 Sun, circular orbits, cylindrical Earth shadow, 30° shells uniform in RAAN, SSO shells at 06:00/18:00 local-time anchors with a continuous uniform ±10° LTAN spread, shell 4 corrected to sun-synchronous 98.263°; 10-minute time grid over 2027.

| Quantity | Canonical value |
|---|---|
| Fleet annual mean sunlit fraction | **82.024%** (820,240 satellites on average) |
| Fleet minimum (instantaneous = worst-day mean) | **79.798%** on **2027-12-21** (797,983 satellites; 2027-06-21 is a near-tie at 79.805%) |
| Fleet maximum | 83.408% (2027-08-16) |
| 30° shells, annual means | 64.60% (S1), 66.37% (S3), 69.00% (S5) |
| SSO shells, annual means (corrected S4) | 94.93% (S2), 96.39% (S4), 98.10% (S6) |
| Avg computed power at 210 / 300 / 400 kW arrays | 143.54 / 205.06 / 273.41 GW |
| Firm (no compute battery, min over 2027) at 210 / 300 / 400 kW | **139.65 / 199.50 / 265.99 GW** |
| 175 GW constant load | **fails at 210 kW** (−35.35 GW worst), **closes at 300 kW** (+24.50 GW worst headroom); break-even array 263.2 kW |
| Worst-eclipse battery, full fleet, 175 kW, 80% usable DoD, 200–250 Wh/kg | **79.38 GWh usable → 99.22 GWh nameplate → 496.1 / 396.9 kt → 4,961 / 3,969 Starship 100 t payloads** |

The 400 kW rows assume the 250 kW compute peak is lifted. With the published 250 kW cap, 400 kW behaves like 300 kW: average 205.06 GW, firm 199.50 GW.

**The three most defensible public numbers**

1. **82.0% mean / 79.8% worst-day** sunlit fraction for a model 1M-satellite fleet in 2027 (3.6 pp seasonal structure; no diurnal cycle).
2. **At 210 kW per satellite the zero-battery firm compute is 139.6 GW — 35.4 GW short of 175 GW.** A 300 kW array gives 199.5 GW firm (+24.5 GW worst-case headroom); the break-even array is 263 kW (η = 83.3%).
3. **Holding 175 kW through each satellite's own worst 2027 eclipse needs 79.4 GWh usable (99.2 GWh nameplate at 80% DoD), i.e. ~397–496 kt of packs — about 4,000–5,000 Starship 100 t payloads** (illustrative, pack-only).

**What not to say**

- Do **not** say "dawn-dusk SSO is eclipse-free". At 97.7–99.4° the SSO shells have solstice eclipse seasons; the worst satellites in S2/S4/S6 see 23.3 / 20.3 / 16.7-minute eclipses under the ±10° LTAN spread.
- Do **not** present the fleet as "flat": the annual range is 79.80–83.41% (3.61 pp), driven by the SSO half; the 30° half alone is 66.18–68.30%.
- Do **not** use the repo's **16-satellite, 40-job, "0 vs 633 Wh"** run as evidence about Starmind. It uses 11 Starlinks, 4 Ningxia-1 and 1 Jilin-1 (not 16 Starlinks, not 30°/SSO Starmind orbits), 400 W synthetic load, 6 h; both arms complete all 40 jobs, total energy is identical (2,666.7 Wh), and the battery draw is a pure accounting shift. See §6.
- Do **not** cite DA 26-1273 as the operative order: it was rescinded and reissued as **DA 26-1384** on 28 Dec 2026. The six nominal shells and 1M total are unchanged (see §1).
- Do **not** mix battery bases: 30°-only worst = 256–320 kt; full-fleet average-eclipse = 263–329 kt; full-fleet per-satellite worst = 397–496 kt; absolute β=0 central bound = 512–640 kt. The recommended headline is the full-fleet per-satellite worst (397–496 kt); state the basis whenever you quote a number.

---

## 1. Sources and regulatory status (verified 31 Dec 2026)

### 1.1 The FCC order was reissued on 28 December 2026

I downloaded and read both PDFs directly:

- **DA 26-1384** — *Memorandum Opinion and Order and Authorization*, adopted/released 28 Dec 2026, 14 pages: <https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf>
- **Erratum, DOC-428637**, released 28 Dec 2026, 1 page: <https://docs.fcc.gov/public/attachments/DOC-428637A1.pdf>. It says: "Pursuant to 47 C.F.R. § 1.113(a) … the Chief of the Space Bureau, on her own motion, hereby rescinds DA 26-1273, and reissues the Memorandum Opinion and Order and Authorization … as DA-1384 [i.e. DA 26-1384], to reflect a discrete number of typographical corrections and to clarify the intended terms and conditions of the Grant."
- **DA 26-1273** (25 Nov 2026) is superseded: <https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf>. The 28 Dec reissue is the operative order as of this audit.

**What did NOT change:** the six nominal shells and 1,000,000 authorised satellites. DA 26-1384's grant page repeats, verbatim:

| Shell | Altitude (km) | Inclination (°) |
|---|---|---|
| 1 | 550–568 | 26–32 |
| 2 | 565–585 | 97.7 |
| 3 | 686–718 | 30 |
| 4 | 707–744 | 97.2 |
| 5 | 946–978 | 30 |
| 6 | 967–1002 | 99.4 |

**What did change materially for policy reading (not for our arithmetic):**

- The grant's altitude envelope is now described as **500–2,000 km**; a supplement with updated altitudes/inclinations (+ modified ITU filings) is required before deploying outside the six nominal parameter sets.
- The >600 km debris-plan condition is narrowed to satellites **not** disposed via atmospheric re-entry (it previously read as any satellite above 600 km).
- Missing a milestone now produces **partial termination under Part 100 §100.146(b)(3)** rather than the authorization becoming "null and void".

Milestone dates are unchanged: 1 satellite by 25 Nov 2033, 10% by 25 Nov 2035, 50% by 25 Nov 2038, all 1M by 25 Nov 2040. An application for review filed by environmental groups (23 Dec 2026) does not stay the licence; per Space Law Journal, the reissue is complete replacement text. Sources: the FCC PDFs above; Space Law Journal, "FCC Reissues SpaceX's Starmind Licence", 31 Dec 2026, <https://spacelawjournal.com/spacex-starmind-reissued-licence-fcc/>.

The FCC order itself does **not** divide the 1,000,000 satellites among the six shells, nor does it specify the local time of the SSO planes. Both are model assumptions:

- **Per-shell counts** are the allocation used in **arXiv:2612.18584**, Table 1 (83,414 / 83,414 / 206,411 / 206,411 / 210,175 / 210,175), proportional to SpaceX's filed per-shell maxima (which sum to 1,198,120, above the 1,000,000 total). They are a **modelled allocation**, not an FCC figure.
- **SSO LTAN** is unpublished. Our baseline adopts the arXiv paper's *reference plane scenario*: two planes per sub-shell, ascending nodes at 06:00 and 18:00, each plane's offset uniform within ±10° (±40 min).

### 1.2 arXiv shell/plane source

Pedro Pallotta, *"One million satellites in the night sky: a physical simulation of the naked-eye visibility of the Starmind constellation"*, arXiv:2612.18584v1 [astro-ph.IM], 11 Dec 2026: <https://arxiv.org/abs/2612.18584> (HTML: <https://arxiv.org/html/2612.18584>). Relevant parts:

- §2.1, Table 1: shell altitudes/inclinations, sub-shell and plane counts, filed maxima, model satellite counts.
- §2.1: "the constellation is divided in proportion to the per-shell maxima … 16.7% below 600 km, 41.3% between 686 and 744 km and 42.0% between 946 and 1,002 km, with half of each band at each inclination." That gives the counts above (sum 1,000,000, exactly 500,000 per inclination family).
- §2.1: the three SSO plane scenarios — ±10° reference, exact 06:00/18:00, all-18:00 (Gaussian 45 min) — and the note that LTAN is unpublished.
- §2.1: shell 4. "Between 707 and 744 km the Sun-synchronous inclination ranges from 98.2° to 98.4°; with 97.2°, equation (1) gives 313° per year, and the local time of the planes falls behind by about 3.1 hours per year. The value of 97.2° is Sun-synchronous only at 446 km, below all the shells … It is therefore probably a one-digit slip for 98.2°; both documents, however, give 97.2°." Both readings are treated there; we do the same here.

### 1.3 Published spacecraft design and the 300/400 kW statement

- 210 kW solar array; 250 kW peak compute; 175 kW average compute; 160 m² deployable liquid radiator; 75 m span; 30 m height; 250 W/m² array output. Sources: arXiv:2612.18584 §1/§2.2 ("a 210 kW solar array with a power density of 250 W m⁻², a 160 m² deployable liquid radiator, and a computing load of up to 250 kW peak and 175 kW average"); Wikipedia *Starmind (satellite)*, accessed 31 Dec 2026: <https://en.wikipedia.org/wiki/Starmind_(satellite)>.
- 300–400 kW: Elon Musk, X post, 30 Dec 2026, quoted by Yahoo Finance: **"We will probably move that up to ~300kW of solar per satellite, maybe 400kW, for reasons that will become obvious in a few weeks."** (<https://finance.yahoo.com/technology/ai/articles/musk-wants-300kw-solar-per-143754557.html>). This is a statement, not a filed specification. Treat 300/400 kW as scenario sensitivities.

**Assumption we add:** compute conversion efficiency η = 175 / 210 = **83.33%** (array-to-compute), as instructed. This is not a published efficiency; the published figures are 175 kW average / 250 kW peak compute and a 210 kW array. We test η = 100%, 90%, 83.3%, 80% and 75% explicitly in §4. For the 300 kW array, η·300 = 250 kW exactly equals the published compute peak. For 400 kW, η·400 = 333 kW exceeds the published 250 kW peak: we show both an "uncapped compute" 400 kW row and a capped-at-250 kW row.

---

## 2. Model and definitions

### 2.1 Shells and weights

Representative altitude = midpoint of the altitude band (shell 1 uses the requested 559 km, 29.0°). N is the arXiv allocation.

| Shell | Alt (km) | Incl (°) | N | Weight | Period (min) | Model kind |
|---|---|---|---|---|---|---|
| 1 | 559 | 29.0 | 83,414 | 8.3414% | 95.688 | 30°, uniform RAAN |
| 2 | 575 | 97.7 | 83,414 | 8.3414% | 96.020 | SSO, 06:00/18:00 ±10° |
| 3 | 702 | 30.0 | 206,411 | 20.6411% | 98.665 | 30°, uniform RAAN |
| 4 | 725.5 | 97.2 → **98.263** | 206,411 | 20.6411% | 99.158 | SSO, corrected, 06:00/18:00 ±10° |
| 5 | 962 | 30.0 | 210,175 | 21.0175% | 104.156 | 30°, uniform RAAN |
| 6 | 984.5 | 99.4 | 210,175 | 21.0175% | 104.635 | SSO, 06:00/18:00 ±10° |

The two families are exactly 500,000 each (50% / 50%). Sum = 1,000,000. Period T = 2π√(a³/μ), a = R_E + altitude, R_E = 6371 km, μ = 398,600.4418 km³/s².

### 2.2 Sun over 2027

- Low-precision Meeus solar coordinates (apparent RA/dec) on a 10-minute grid: 52,560 samples from 2027-01-01T00:00 UTC to 2027-12-31T23:50 UTC.
- 2027 apparent declination range: **−23.437° to +23.437°**; minimum at 2027-12-22 02:40 UTC, maximum at 2027-06-21 14:10 UTC.
- Equation of time: −14.21 to +16.43 min; mean-Sun RA rate 0.98564736°/day.
- **Apparent RA/dec** defines the Sun vector for geometry. **Mean-Sun RA** defines LTAN: LTAN(h) = 12h + (Ω − α_mean)/15° (06:00 → Ω−α_mean = −90°). The difference (EoT) is included; omitting it shifts the fleet mean by only +0.017 pp, but it is physically the right definition of LTAN.
- No Earth rotation is needed for sunlit fraction: the geometry is inertial; "time of day" only enters through the Sun's slowly changing RA/dec.

### 2.3 Eclipse geometry

**Baseline — cylindrical shadow.** With β = β-angle (sin β = n·s; n orbit normal, s Sun unit vector), r = R_E + h:

  f_ecl(β) = acos( sqrt(1 − (R_E/r)²) / cos β ) / π if |β| < β*; else 0,
  β* = acos(sqrt(1 − (R_E/r)²)).

This is exact for a circular orbit with a cylindrical shadow. The same formula gives the per-orbit eclipse duration: t_ecl = f_ecl·T. An orbit average over phase equals f_ecl, so the ensemble mean sunlit fraction of a shell at time t is 1 − mean over its RAAN distribution of f_ecl(β(Ω,t)).

**Sensitivity — conical umbra** (finite Sun, angular radius 0.2666°): solve the umbra-cone intersection exactly; replaces the cylinder radius by R_E − d·tan(α☉). It gives a fleet mean of 82.196% vs 82.024% cylindrical (+0.172 pp; less eclipse). Baseline stays cylindrical (the slightly conservative choice). Penumbra partial illumination, Earth oblateness in the shadow, and atmospheric refraction are not modelled. A 0.5° solar disk makes the transition a soft edge of order 0.02–0.05 min in time — far below headline resolution.

**Validation:** dense orbital sampling agrees with both analytic eclipse fractions to <1e-5 (max absolute error); explicit 120k-state vector shadow tests at four dates agree to ≤0.32 pp (consistent with binomial sampling); a stratified 25-date × 20k-state Monte Carlo reproduces annual mean sunlit fractions to ≤0.031 pp; numerical worst-eclipse durations agree with analytic to ≤0.01 min. Details in [`outputs/validation.json`](outputs/validation.json) and §2.6.

### 2.4 Node distributions and shell 4

- **30° shells (1, 3, 5):** RAAN uniform over 360° (720 equal quadrature nodes), orbital phase analytic. Everything is averaged over uniform RAAN, as requested.
- **SSO shells (2, 6):** nominal inclinations 97.7° / 99.4° (within 0.04° of exact SSO at the midpoint; their small actual J2 drift vs. the mean Sun, +1.77° and +0.88° per year, is included). Nodes: 50% at the 06:00 anchor, 50% at the 18:00 anchor; within each anchor, a continuous uniform offset over ±10° (21 quadrature nodes/anchor). This is the arXiv reference scenario.
- **Shell 4 — three readings:**
  1. **Corrected SSO (baseline):** 98.263° — the exact sun-synchronous inclination at 725.5 km, dawn-dusk ±10°. Both FCC and arXiv list 97.2°; the arXiv note says 97.2° is likely a one-digit slip for 98.2° and is SSO only at 446 km.
  2. **Literal 97.2°, drifting from dawn-dusk:** at 725.5 km, J2 gives Ω̇ = 0.860°/day vs the Sun's 0.986°/day, i.e. **−0.126°/day, −3.07 h/year**. Starting 2027-01-01 at 06:00/18:00 ±10°, the planes end 2027 about 3 h away from dawn-dusk; this is the "drift" case.
  3. **Literal 97.2°, uniform over all longitudes:** what a mature, deployment-spread shell looks like; a separate sensitivity.
- **LTAN spread scenarios:** exact (0°), baseline ±10°, ±20°; plus an all-06:00 exact sensitivity to show why the 50/50 anchor mix matters.

### 2.5 Definitions (important when quoting)

- **Annual mean sunlit fraction** — unweighted time mean of the ensemble shell/fleet sunlit fraction over the 10-minute 2027 grid.
- **Minimum / maximum sunlit fraction** — min/max of that 10-minute ensemble series over 2027. The fleet minimum equals the worst-day mean to <0.0001 pp (79.7983% vs 79.7983%), so "worst day" and "min over 2027" are numerically interchangeable here. The worst day is **2027-12-21**; 2027-06-21 is 79.805%.
- **Sunlit count** — N × fraction: mean 820,240, minimum 797,983, maximum 834,077 satellites. A random-phase realization would have binomial 1σ ≈ 400 satellites (0.04 pp); the ensemble calculation is deterministic and slightly idealised. Even-phased operational satellites would fluctuate less.
- **Average solar / average compute** — over the whole fleet: N × f_mean × P_array, and N × f_mean × η·P_array. For N=1,000,000, P in kW numerically equals GW.
- **Firm compute (no compute battery)** — the constant fleet load that can be served at every instant if all sunlit satellites' compute can be routed to any job: min_t Σ_sunlit η·P_array = N × f_min × η·P_array. This assumes 100% of sunlit capacity is dispatchable, perfect global routing, no thermal/pointing/downlink/attitude/failure/availability margin, and zero compute battery. It is a capacity bound, not a service guarantee.
- **Headroom for 175 GW** — C(t) − 175 GW; "minimum headroom" = min over 2027 = firm − 175. "Average headroom" = avg compute − 175.
- **"Smooth"** — I test whether the fleet fraction has a repeatable time-of-day cycle or a seasonal dip; see §3.3.

### 2.6 Validation details

From `outputs/validation.json`:

| Check | Result |
|---|---|
| Analytic vs dense orbit sampling, cylindrical & conical, all shells × β=0…75° | max abs error < 0.00001 |
| Explicit-state (120k states) sunlit fraction at 4 dates (Mar/Jun/Sep/Dec) | max abs error 0.319 pp (sampling σ≈0.14 pp; mean residual −0.02 pp) |
| Stratified annual mean: 25 dates × 20k states per shell | max abs error 0.031 pp |
| Worst eclipse duration: 1M-point orbit mask at worst β | max abs error 0.010 min |
| Solar ephemeris | dec ±23.437°, EoT −14.21…+16.43 min; solstices 2027-06-21 14:10 UTC / 2027-12-22 02:40 UTC |

The explicit-state test is an independent implementation: sample RAAN offsets and orbital phase, build 3-D positions, dot with the Sun vector, and test `p·s < 0` and `|p − (p·s)s| < R_E`. It does not use the analytic arc-cosine formula.

---

## 3. Sunlit-fraction results (A, D, E)

### 3.1 Baseline per-shell results

| Shell | Mean sunlit | Instantaneous min | Instantaneous max | Worst-day mean (date) | Mean sunlit count | Min sunlit count |
|---|---|---|---|---|---|---|
| 1 (559 km, 29°) | **64.60%** | 63.81% | 65.47% | 63.81% (Sep 23) | 53,886 | 53,226 |
| 2 (575 km, 97.7°) | **94.93%** | 88.67% | 100.00% | 88.67% (Dec 21) | 79,181 | 73,966 |
| 3 (702 km, 30°) | **66.37%** | 65.44% | 67.41% | 65.44% (Sep 23) | 137,003 | 135,078 |
| 4 (725.5 km, corrected 98.263°) | **96.39%** | 90.46% | 100.00% | 90.46% (Jun 21) | 198,963 | 186,729 |
| 5 (962 km, 30°) | **69.00%** | 67.84% | 70.30% | 67.84% (Sep 23) | 145,017 | 142,589 |
| 6 (984.5 km, 99.4°) | **98.10%** | 93.15% | 100.00% | 93.15% (Dec 21) | 206,189 | 195,775 |
| **Fleet weighted** | **82.024%** | **79.798%** | **83.408%** | **79.798% (Dec 21)** | **820,240** | **797,983** |
| 30° aggregate (500k) | 67.181% | 66.178% | 68.303% | — | 335,907 | 330,892 |
| SSO aggregate (500k) | 96.867% | 91.294% | 100% | — | 484,334 | 456,471 |

The per-shell "instantaneous min/max" are a smooth seasonal envelope, not orbit-to-orbit flicker: because every shell has many evenly distributed phases and RAANs, the shell-average is smooth. The "worst single satellite" is much lower at each moment: the smallest per-satellite sunlit fraction is 1 − the worst eclipse fraction: 62.87% (S1), 75.71% (S2), 64.30% (S3), 79.53% (S4), 66.49% (S5), 84.04% (S6). For routing/firm capacity the fleet ensemble is the relevant quantity; for a single satellite's battery, the worst satellite is.

The 30° shell means rise with altitude (64.60 → 66.37 → 69.00%) because eclipse fraction falls with altitude. SSO means are high but not 100%: the SSO half is 96.87% mean and has a clear 91.29% worst moment.

Annual mean eclipse fractions (1 − mean sunlit) are: S1 35.40%, S2 5.07%, S3 33.63%, S4 3.61%, S5 31.00%, S6 1.90%; fleet 17.98%. The 30° aggregate is eclipsed 32.82% of the year on average; the SSO aggregate 3.13%.

**Band sensitivity (not a separate model):** varying altitude across the full band at fixed inclination gives per-shell mean ranges: S1 64.49–64.71%, S2 94.74–95.09%, S3 66.20–66.55%, S4 96.24–96.54%, S5 68.85–69.15%, S6 97.90–98.25%. All-low fleet mean 81.86% / min 79.56%; all-high 82.18% / min 79.99%. The S1 inclination band 26–32° (at 559 km) gives 64.36–64.88%. So the chosen midpoints are representative; band uncertainty is ~±0.2 pp at fleet level, far below the model-scenario spread. (These are sensitivities, not error bars.)

### 3.2 LTAN spread and shell 4 scenarios

Fleet and SSO-shell annual mean sunlit fractions; the 30° shells are unchanged in every row (64.60 / 66.37 / 69.00%). "Min" is the min instantaneous fleet fraction over 2027.

| Scenario | S2 | S4 | S6 | Fleet mean | Fleet min | Fleet max |
|---|---|---|---|---|---|---|
| **Baseline** (±10°, shell 4 corrected 98.263°) | 94.93% | **96.39%** | 98.10% | **82.024%** | **79.798%** | 83.408% |
| Exact 06:00/18:00 (no spread), S4 corrected | 95.32% | 96.75% | 98.42% | 82.195% | 79.997% | 83.528% |
| ±20° LTAN spread, S4 corrected | 93.45% | 95.32% | 97.18% | 81.484% | 79.289% | 83.138% |
| Shell 4 literal 97.2°, drifting from 06:00/18:00 ±10° | 94.93% | **86.83%** | 98.10% | 80.050% | 75.521% (Dec 31) | 83.265% |
| Shell 4 literal 97.2°, nodes uniform over longitudes (mature) | 94.93% | **76.53%** | 98.10% | 77.924% | 76.450% | 78.748% |
| All SSO at exactly 06:00, no spread (sensitivity) | 95.38% | 96.82% | 98.44% | 82.220% | 75.842% | 84.151% |
| Shell 4 rounded 98.2° (not exact SSO at 725.5), drift included | 94.93% | 96.43% | 98.10% | 82.032% | 79.799% | 83.408% |

Raw: [`outputs/fleet_scenarios.csv`](outputs/fleet_scenarios.csv). Observations:

- **The ±10° spread matters modestly** (±20°: mean −0.54 pp, min −0.51 pp vs baseline; exact: mean +0.17 pp, min +0.20 pp).
- **Shell 4's inclination is not a rounding detail.** Corrected SSO gives 96.39% and fleet mean 82.02%. Literal 97.2° drifting from dawn-dusk gives 86.83% for S4 and 80.05% fleet mean, with a December dip to 75.52%. If the shell is truly populated with deployment-spread nodes, S4 is 76.53% and fleet 77.92%. Flag the shell-4 assumption prominently; do not silently use 97.2° with fixed dawn-dusk LTAN.
- **The 50/50 06:00/18:00 anchor mix is essential to the baseline's small seasonal dip.** All at 06:00 exact has the same annual mean (82.22%) but a worst day of 75.84% — a 6.4 pp dip. With ±10° spread around both anchors, the two eclipse seasons (June for the 18:00 nodes, December for the 06:00 nodes) partly fill each other. This is an assumption, not a published fact.

SSO annual-mean range under baseline: **94.93–98.10%** (not the earlier provisional 94.7–97.9%). 30° range: **64.60–69.00%**.

### 3.3 Day and year structure — testing the "smooth" claim (D)

The claim "the fleet's aggregate sunlight is smooth because 30° nodes are spread over all longitudes" is **half right**. What the numbers show:

- **No diurnal cycle.** Time of day has no separate effect: geometry is inertial; the Sun's RA/dec change slowly. Within-day ranges: mean over all days 0.042 pp, maximum 0.210 pp (on 2027-11-13, near the start/end of an SSO eclipse season). On the two solstices and equinoxes the within-day range is <0.001 pp. The 30° aggregate is even smoother (per-shell daily range ≤0.044 pp); the SSO aggregate can change up to 1.04 pp in a day during an eclipse-season edge. There is no 24-hour dip.
- **There is a real seasonal dip.** Fleet daily-mean range: **79.80% (2027-12-21) to 83.40% (2027-08-16)**; 3.61 pp peak-to-peak. Monthly means: Jan 80.96, Feb 83.22, Mar 83.11, Apr 83.26, May 81.85, Jun 79.91, Jul 80.78, Aug 83.18, Sep 83.12, Oct 83.21, Nov 81.89, Dec 79.91%. Low months are June and December (SSO eclipse seasons at the two solstices); high months are Feb–Apr and Aug–Oct.
- **Decomposition.** The 30° half alone is 66.18–68.30% (2.1 pp, slow, peaking at the solstices and lowest at the equinoxes). The SSO half is 91.29–100% (8.7 pp, dipping at solstices). The SSO half therefore drives the fleet seasonal dip; the 30° half is the smooth, non-seasonal stabiliser. If someone argues the fleet is smooth *because* of the 30° RAAN spread, they are ignoring the exactly sun-synchronous half: its eclipses arrive together in season.
- The full 10-minute series is in [`outputs/fleet_sunlit_2027_10min.csv`](outputs/fleet_sunlit_2027_10min.csv); daily means/min/max in [`outputs/daily_fleet_2027.csv`](outputs/daily_fleet_2027.csv); monthly in [`outputs/monthly_fleet_2027.csv`](outputs/monthly_fleet_2027.csv).
- Finite-number note: for N=1M, binomial random-phase 1σ ≈ 400 satellites (0.04 pp), small relative to the 3.6 pp seasonal signal. A specifically *uniformly phased* constellation has less noise; our ensemble value is the mean.

**Representative days (fleet min / max over the 24 h):** 2027-03-20 83.089% / 83.089%; 2027-06-21 79.805% / 79.805%; 2027-09-23 83.089% / 83.089%; 2027-12-21 79.798% / 79.799%. Within-day range <0.001 pp on these days.

### 3.4 Orbital periods and eclipse durations (E)

"Central" = β = 0 (longest possible geometric eclipse, independent of SSO assumption). "Worst 2027" = maximum eclipse reached by any satellite in the baseline distribution in 2027 (for 30° shells this equals central; for SSO shells it is the worst node's solstice eclipse under ±10°). "Avg" = fleet/each satellite mean eclipse duration over time (mean f_ecl × T).

| Shell | Period (min) | Central eclipse (min) | Worst 2027 eclipse (min) | Worst eclipse fraction | Avg eclipse (min/orbit) |
|---|---|---|---|---|---|
| 1 | 95.688 | 35.527 | 35.527 | 0.3713 | 33.873 |
| 2 | 96.020 | 35.486 | **23.322** | 0.2429 | 4.872 |
| 3 | 98.665 | 35.222 | 35.222 | 0.3570 | 33.177 |
| 4 (corrected) | 99.158 | 35.182 | **20.302** | 0.2047 | 3.578 |
| 5 | 104.156 | 34.904 | 34.904 | 0.3351 | 32.290 |
| 6 | 104.635 | 34.887 | **16.699** | 0.1596 | 1.984 |

- A 30° satellite sees about 35 minutes of eclipse per orbit (central), roughly 15 orbits/day.
- The SSO worst cases are much shorter but not zero: 23.3 min (S2), 20.3 min (S4 corrected), 16.7 min (S6) for the worst satellite under a ±10° LTAN spread. With exact 06:00/18:00 (no spread) they are 21.2 / 18.2 / 13.3 min. With ±20° spread: 26.7 / 24.3 / 21.9 min. The "dawn-dusk = always sunlit" assumption is wrong for these inclinations and altitudes.
- **Absolute geometric bound:** if every shell saw a central β=0 eclipse, durations would be 35.49 / 35.18 / 34.89 min for the SSO shells as well. This is an upper bound, not the baseline model. See battery sensitivity.

---

## 4. Fleet power and firm capacity (B)

Baseline fleet f_mean = 0.820240, f_min = 0.797983; η = 175/210 = 0.833333. N = 1,000,000.

Formulas: average solar = N·f_mean·P_array; average compute = η·P_array·N·f_mean; firm compute = η·P_array·N·f_min. With N=1e6 and P in kW the numbers are directly GW.

| Array per sat | η·P compute / sunlit sat | Avg solar (GW) | Avg compute (GW) | Firm compute = max constant load, no battery (GW) | Min headroom vs 175 GW | Avg headroom vs 175 GW | Closes 175 GW? |
|---|---|---|---|---|---|---|---|
| **210 kW** | 175 kW | 172.25 | **143.54** | **139.65** | **−35.35** | −31.46 | **NO** |
| **300 kW** | 250 kW | 246.07 | **205.06** | **199.50** | **+24.50** | +30.06 | **YES** |
| **400 kW (uncapped compute)** | 333.33 kW | 328.10 | **273.41** | **265.99** | **+90.99** | +98.41 | YES |
| 400 kW, compute capped at 250 kW | 250 kW | 328.10 | 205.06 | 199.50 | +24.50 | +30.06 | YES (same as 300) |

- **"Max constant fleet compute load with no compute battery" = firm column**: 139.65 / 199.50 / 265.99 GW. A self-consistent 400 kW row is the capped one (199.50 GW) unless the 250 kW compute peak is also upgraded.
- **175 GW = 1M × 175 kW**, the published average-compute figure. At 210 kW, average *solar* is only 172.25 GW — less than 175 GW — and average compute is 143.54 GW. So 175 GW constant cannot close at 210 kW under **any** conversion efficiency: even η=100% gives 172.25 GW average and 167.58 GW firm. Required η at 210 kW for 175 GW firm is **104.4%**.
- **Break-even array size:** P_array = 175 / (f_min·η) = **263.16 kW** (uncapped compute; 219.3 kW compute per sunlit satellite, below the 250 kW peak). A 300 kW array clears it: firm 199.50 GW, min headroom +24.50 GW (14.0% of load), average headroom +30.06 GW (17.2%).
- **Uniform spread vs firm:** firm/average = f_min/f_mean = 0.9728. The seasonal dip costs 2.72% of average capacity. Using the average (143.5/205.1/273.4 GW) as a "firm" number would be wrong; at 300 kW that error is 5.6 GW. The 175 GW answer is unchanged at 300 kW (still closes) and 210 kW (still fails).
- **Efficiency sensitivity** (`outputs/power_efficiency_sensitivity.csv`):

| η | Firm 210 kW | Firm 300 kW | Firm 400 kW | Array needed for 175 GW | 210 kW possible? |
|---|---|---|---|---|---|
| 100% | 167.58 GW | 239.39 GW | 319.19 GW | 219.30 kW | no |
| 90% | 150.82 GW | 215.46 GW | 287.27 GW | 243.67 kW | no |
| **83.33% (baseline)** | **139.65 GW** | **199.50 GW** | **265.99 GW** | **263.16 kW** | **no** |
| 80% | 134.06 GW | 191.52 GW | 255.35 GW | 274.13 kW | no |
| 75% | 125.68 GW | 179.55 GW | 239.39 GW | 292.40 kW | no |

- Interpretation: the qualitative call — 210 kW fails, 300 kW closes, 400 kW is ample — is robust across η=75–100%. At η=75%, 300 kW closes with only +4.55 GW worst-case headroom (firm 179.55); at η=80% +16.5 GW. At η=100%, 400 kW would need its compute cap lifted; with the 250 kW cap, η>83.3% does not increase compute at 400 kW.
- **Caveats for "firm":** it is an ideal capacity bound. It assumes every sunlit satellite can run at full array-limited compute, every job is deferrable and globally routable, perfect inter-satellite links, no thermal/attitude/pointing/downlink/failure constraints, no compute battery and no other reserves. It is not a service-level guarantee. The 250 kW peak is never exceeded in the baseline compute rows (max 250 kW for 300 kW; 333 kW in the uncapped 400 kW scenario is explicitly hypothetical).

---

## 5. Battery sizing and mass (C)

**Basis for the recommended ("pinned") illustration:** every satellite carries a pack to hold **175 kW** continuous compute through **its own worst 2027 eclipse**; per-shell worst is from the baseline distribution above; full 1M fleet; usable depth of discharge **80%** (nameplate = usable / 0.8); pack-level specific energy **200 and 250 Wh/kg**; 100 t Starship payload for mass context. No discharge-efficiency/cycle-life margin is added beyond the 80% DoD; bus/avionics/array/radiator/thermal masses are excluded.

### 5.1 Per-shell, 175 kW, worst 2027 eclipse

| Shell | Worst eclipse (min) | Usable energy 175 kW (kWh/sat) | Nameplate @80% DoD (kWh/sat) | Fleet mass @200 Wh/kg (t) | Fleet mass @250 Wh/kg (t) | Usable energy 250 kW (kWh/sat) |
|---|---|---|---|---|---|---|
| 1 | 35.53 | 103.62 | 129.52 | 54,021 | 43,216 | 148.03 |
| 2 | 23.32 | 68.02 | 85.03 | 35,463 | 28,370 | 97.18 |
| 3 | 35.22 | 102.73 | 128.41 | 132,529 | 106,023 | 146.76 |
| 4 | 20.30 | 59.21 | 74.02 | 76,389 | 61,111 | 84.59 |
| 5 | 34.90 | 101.80 | 127.26 | 133,729 | 106,983 | 145.43 |
| 6 | 16.70 | 48.70 | 60.88 | 63,977 | 51,182 | 69.58 |
| **Fleet** | — | **79.38 GWh usable** | **99.22 GWh** | **496,108 t (496.1 kt)** | **396,886 t (396.9 kt)** | **113.40 GWh usable** |

- Fleet totals: **79.38 GWh usable** at 175 kW; **113.40 GWh usable** at 250 kW (1.4286×). Nameplate at 80% DoD: 99.22 GWh / 141.75 GWh.
- Mass: **at 200 Wh/kg: 496.1 kt**; **at 250 Wh/kg: 396.9 kt**; 250 kW: 708.7 kt / 567.0 kt. Starship 100 t payload equivalents: **4,961 / 3,969** (175 kW); 7,087 / 5,670 (250 kW).
- This is "pack only, nameplate at 80% DoD". It assumes each shell's *worst* satellite sets the pack for all its satellites. 80% usable DoD is an assumption; at 90% DoD multiply nameplate/mass by 0.889; at 100% by 0.8 (not recommended).
- The fleet-average eclipse (each satellite's mean orbit, not worst) is 18.02 min; using it gives 52.56 GWh usable and 262.8–328.5 kt. **Do not use average eclipse to size a pack that must survive the worst eclipse.**

### 5.2 Battery basis comparison — choose the label, not just the number

| Basis | Usable 175 kW (GWh) | Nameplate @80% DoD (GWh) | Mass @200 / @250 Wh/kg (kt) | Starship 100 t payloads (@250–@200 Wh/kg) |
|---|---|---|---|---|
| **Full fleet, per-satellite worst 2027 eclipse (recommended "pinned")** | **79.38** | **99.22** | **496.1 / 396.9** | **3,969–4,961** |
| Full fleet, absolute central β=0 bound for every shell | 102.44 | 128.06 | 640.3 / 512.2 | 5,122–6,403 |
| Full fleet, fleet-average eclipse (not worst) | 52.56 | 65.71 | 328.5 / 262.8 | 2,628–3,285 |
| 30° shells only, worst eclipse (30° satellites only) | 51.24 | 64.05 | 320.3 / 256.2 | 2,562–3,203 |
| Full fleet, worst, 100% DoD (not recommended) | 79.38 | 79.38 | 396.9 / 317.5 | 3,175–3,969 |
| Full fleet, worst, 250 kW peak, 80% DoD | 113.40 | 141.75 | 708.7 / 567.0 | 5,670–7,087 |

- **The earlier 257–321 kt figure is the 30°-only worst-eclipse number** (51.24 GWh usable at 80% DoD, 200–250 Wh/kg) — or, almost coincidentally, the full-fleet *average*-eclipse basis. It is **not** the full-fleet worst case. If a public line says "if every satellite were pinned to 175 kW through eclipse", use **397–496 kt**, not 257–321 kt.
- 100% DoD gives 317.5–396.9 kt, which matches the original JS 314.8–393.6 kt (their per-shell worst durations are slightly shorter). We recommend 80% usable DoD and the 397–496 kt range.
- Scenario sensitivity of the worst-eclipse pack (175 kW, 80% DoD, 250 Wh/kg): baseline 396.9 kt; exact LTAN 377.7 kt; ±20° 429.0 kt; shell-4 literal drift 436.0 kt; shell-4 literal uniform 441.7 kt; all-06:00 exact 377.7 kt. Raw: [`outputs/battery_scenario_sensitivity.csv`](outputs/battery_scenario_sensitivity.csv).
- **Mass context:** 396.9–496.1 kt is 3,969–4,961 payloads of 100 t. This is pack mass only and a payload-equivalent count, not a launch count: adapters, containers, transfer stages, propellant and vehicle reuse are ignored. It also excludes all non-battery satellite mass.
- **250 kW peak:** if 250 kW must be held through eclipse (not just 175 kW average), total energy is 113.4 GWh usable (79.38 × 250/175); per-shell values are in [`outputs/battery_per_shell_baseline.csv`](outputs/battery_per_shell_baseline.csv). This is a conservative "hold peak through the whole eclipse" illustration; no duty-cycle/peak-shaving is assumed.
- **Do not forget** that a satellite still needs bus/survival power, thermal control and avionics batteries; this is a *compute-only* pack. "No compute battery" does not mean no batteries.

---

## 6. The existing repo claim: 16 satellites, 40 jobs, 0 vs 633 Wh

Files: `apps/web/src/lib/scenario.ts`, `apps/web/src/lib/scheduler.ts`, `apps/web/data/results.json`, `apps/web/data/starlink-snapshot.json`. This is a SIMULATED toy, and it is **too weak to use as evidence about Starmind**.

What is actually in the run:

- 16 objects in the snapshot: **11 STARLINK** (incl. 53.0–53.15°, altitudes ≈210–450 km), **4 NINGXIA-1** (45.0°, ≈894 km), **1 JILIN-1 GAOFEN 2A** (97.49°, ≈443 km). It is not 16 Starlinks and it is not a Starmind sample: no 30° shell, no 550–1002 km SSO Starmind shells, and 5 of 16 objects are other operators' satellites.
- Window: 2026-11-27 00:00 UTC for 6 h; 60-s steps (360 steps); 40 jobs × 10 work-steps; 60-step deadlines. Sunlit fraction 70.3% for that mixed set/window.
- Power model: 400 W compute when a job runs, 500 W solar when sunlit, 200 Wh battery cap, 100 Wh initial per sat; "assumptions (not sourced)" per the UI. [[scenario.ts](../../apps/web/src/lib/scenario.ts)]
- Results: both policies complete all 40 jobs, 0 missed. Sunlit: 0 Wh battery drawn, 2,666.7 Wh solar used. Naive: 633.3 Wh battery drawn, 2,033.3 Wh solar used, 57 stalled sat-steps.

Why the "0 vs 633 Wh" headline is too weak or misleading:

1. **Total energy is identical.** 40 jobs × 10 min × 400 W = **2,666.7 Wh**. Sunlit: 2,666.7 solar + 0 battery. Naive: 2,033.3 solar + 633.3 battery. The 633 Wh is simply 23.75% of the load shifted from solar to battery; it is not an energy saving, and the same 40 jobs complete in both arms. A public "0 vs 633" line invites the false reading that the scheduler saved 633 Wh.
2. **"0 Wh battery" is by construction.** The sunlit policy is only allowed to assign to sunlit satellites; it never draws the battery. With 40 jobs needing 400 satellite-steps and 4,051 sunlit satellite-steps available (16×360×70.3%), the run uses ≈9.9% of the sunlit capacity. There is no capacity pressure; of course no battery is needed.
3. **The toy is tiny and mismatched.** 16 satellites; 6 h; 400 W compute; 500 W solar; 100–200 Wh batteries. The published AI1 design is 210,000 W array + 175,000 W average / 250,000 W peak compute — roughly 440–625× the 400 W synthetic compute load, with 1,000,000 satellites and 30°/SSO shells. Extrapolating or comparing is meaningless.
4. **The "naive" baseline is a strawman.** It ignores sunlight and draws batteries; it still completes all 40 jobs (57 transient stalled sat-steps, no missed deadline). The experiment therefore does not show a through-put, deadline or cost advantage; only the accounting difference the policy was defined to create.
5. **Battery size is arbitrary.** 16 × 200 Wh = 3.2 kWh cap; 633 Wh is 19.8% of that; initial 1.6 kWh. The result depends on those arbitrary inputs. The 1M projection in `docs/SCALING.md` uses different placeholder values (1.0 kW solar / 0.5 kW compute / 0.5 kWh battery), not the published Starmind design.
6. **"16 sats" is not a Starmind sample.** The snapshot includes non-Starlink objects and retrograde/Jilin at 97.5° — but none of the six Starmind shell kinds. The 70.3% sunlit fraction should not be compared with or averaged with our 82.0% Starmind figure.

**Recommendation:** keep the 16-sat run only as a SIMULATED code demo, explicitly labelled with its inputs and its toy scope. Do not put "0 vs 633 Wh" in a public briefing headline, and never cite it as Starmind/SpaceX evidence. If a scheduler claim is needed, use the fleet firm-capacity arithmetic in §4 and label the routing assumption. Also note the existing `extrapolate.ts` 1M panel uses unsourced placeholders (1.0 kW solar / 0.5 kW compute / 0.5 kWh battery) and must not be mixed with the 210 kW design either.

---

## 7. Suggested public headlines and embarrassment traps

### 7.1 Three most defensible headline numbers

1. **"Modelled 1M-satellite Starmind fleet: 82.0% mean sunlit in 2027, 79.8% worst day."** These come from the six published shells, the arXiv count allocation, and an explicit 2027 Sun/eclipses model. Label: SIMULATED/PROJECTED; per-shell means 64.6–69.0% (30°) and 94.9–98.1% (SSO, corrected shell 4).
2. **"175 GW constant compute does not close on the 210 kW design: firm capacity is 139.6 GW. A 300 kW array gives 199.5 GW firm (+24.5 GW worst-case headroom); break-even is ~263 kW."** Also state the model assumptions: η=83.3% assumed, no compute battery, perfect routing, no other losses. This is the strongest quantitative statement about the design.
3. **"Sizing every satellite's pack for its own worst 2027 eclipse at 175 kW needs 79.4 GWh usable (99.2 GWh nameplate at 80% DoD): ~397–496 kt of packs, ~4,000–5,000 Starship 100 t payloads."** Illustrative, pack only; 30°-only is 256–320 kt; average-eclipse is 263–329 kt; absolute central bound 512–640 kt.

Optional fourth (if space): **"Dawn-dusk SSO is not eclipse-free — the worst SSO satellites still see 17–23 min eclipses, and the fleet sunlit fraction has a 3.6 pp seasonal dip."**

### 7.2 Arithmetic and modelling traps

1. **Dawn-dusk ≠ no eclipse at 97.7–99.4°.** The SSO half is not 100% lit: its aggregate varies 91.3–100%; worst S2/S4/S6 eclipses are 23.3/20.3/16.7 min (baseline ±10°). If one assumed 100% for the 500k SSO satellites, fleet mean would be exaggerated by several points.
2. **Average ≠ firm.** Firm capacity uses the minimum over 2027 (79.80%), not the mean (82.02%). Ratio 0.973; at 300 kW the mistake is 5.6 GW; at 210 kW it does not rescue 175 GW.
3. **"1M × 175 kW = 175 GW" is a nameplate/mean-compute statement, not deliverable power.** At 210 kW the fleet average solar is only 172.25 GW, average compute 143.54 GW, firm 139.65 GW. Required array for 175 GW firm is 263 kW; required η at 210 kW is 104.4% (impossible).
4. **250 kW compute peak vs 400 kW array.** 400 kW only helps if the 250 kW compute cap is lifted. With the published peak held, a 400 kW array gives the same 199.5 GW firm as 300 kW. At 300 kW, η=83.3% exactly equals the 250 kW published peak — coherent.
5. **Shell 4 is 97.2° in both FCC and arXiv, but 97.2° is not sun-synchronous at 725.5 km** (98.26° is). Literal 97.2° drifts −3.1 h/year; starting dawn-dusk its fleet mean falls to 80.05% with a 75.52% December low; uniform deployment nodes give 77.92%; corrected SSO gives 82.02%. Either state the correction explicitly or show both; do not call 97.2° SSO.
6. **"Smooth" needs qualification.** No time-of-day cycle (max within-day 0.21 pp), but a 3.61 pp seasonal dip (79.80–83.41%) exists, driven by the SSO half. If all SSO were at one LTAN anchor (all 06:00), worst day drops to 75.84%. The 50/50 06:00/18:00 mix is an assumption (LTAN unpublished).
7. **Battery basis whiplash.** 256–320 kt (30° only), 263–329 kt (average eclipse), 397–496 kt (full-fleet worst, 80% DoD; recommended), 512–640 kt (central bound), 567–709 kt (250 kW peak), 317–397 kt (100% DoD). Always state DoD, basis and whether it is pack-only. Never mix 100%-DoD numbers with 80%-DoD ones.
8. **Per-shell counts are model allocation, not an FCC decision.** The order gives 1M total and six nominal shells; the arXiv allocation (proportional to filed maxima summing 1.198M) is what we, and the arXiv paper, use.
9. **Regulatory citation.** DA 26-1273 was rescinded and reissued as DA 26-1384 on 28 Dec 2026; cite the latter (or both, clearly marked). Six shells and 1M unchanged. The grant is in part and conditional; it is not a finding of technical or economic viability.
10. **This is a 2027 Sun year, not a 2027 operation.** No Starmind satellite is licensed to launch before the first milestone (25 Nov 2033); full 1M by 25 Nov 2040. Don't present our 2027 numbers as a 2027 forecast or measured fleet.
11. **Idealizations in the firm claim.** Circular orbits; no drag/eccentricity/inclination spread; cylindrical shadow; no penumbra; no Earth oblateness shadow; no thermal/pointing/downlink/attitude/failure/availability constraints; perfect routing; zero compute battery; no array degradation; no eclipse by Moon/earthshine. "Firm" is a capacity upper bound, not a guarantee.
12. **Repo toy.** 16 objects are 11 Starlink + 4 Ningxia + 1 Jilin; 400 W synthetic; total energy identical in both arms; "0 vs 633 Wh" is an accounting artifact. Do not put it in public copy (see §6).
13. **Rounding.** Use 82.0 / 79.8 / 139.6 / 199.5 / 266.0 / 79.4 GWh / 99.2 GWh / 397–496 kt. Do not quote 82.03 as a measured precision; it is a model value. The seasonal min is a near-tie between Dec 21 (79.798%) and Jun 21 (79.805%); don't claim "December only" as robust — "the solstice periods" is safer.

---

## 8. Reproduction and files

```
research/orbit-audit/
  REPORT.md                          this report
  orbit_audit.py                     main model + all tables (≈10 s)
  validate.py                        independent dense/Monte Carlo checks (≈3 s)
  outputs/
    results.json                     full nested results
    canonical.json                   flat headline numbers for public copy
    validation.json                  independent checks
    shell_metrics_baseline.csv
    fleet_scenarios.csv
    power_capacity.csv
    power_efficiency_sensitivity.csv
    battery_per_shell_baseline.csv
    battery_scenario_sensitivity.csv
    daily_fleet_2027.csv
    monthly_fleet_2027.csv
    fleet_sunlit_2027_10min.csv
```

Commands: `python3 orbit_audit.py`, then `python3 validate.py` (from this directory; Python 3.9+, numpy only). All inputs are hard-coded in `orbit_audit.py` with their source notes; no network calls are made by the scripts.

---

## 9. Sources

1. FCC, *Space Exploration Holdings, LLC, Application for Launch and Operating Authority for the SpaceX Orbital Data Center System*, Memorandum Opinion and Order and Authorization, **DA 26-1384** (adopted and released 28 Dec 2026): <https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf> (14 pp.; nominal shells and 1,000,000 satellites on the grant page; milestones; conditions).
2. FCC Space Bureau, **Erratum**, DOC-428637 (released 28 Dec 2026), rescinding DA 26-1273 and reissuing the order: <https://docs.fcc.gov/public/attachments/DOC-428637A1.pdf>.
3. FCC, **DA 26-1273** (25 Nov 2026), the superseded original grant: <https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf>.
4. P. Pallotta, *One million satellites in the night sky: a physical simulation of the naked-eye visibility of the Starmind constellation*, arXiv:2612.18584v1 [astro-ph.IM], 11 Dec 2026: <https://arxiv.org/abs/2612.18584> (Table 1, §2.1 shell/plane assumptions, §2.2 AI1 design figures).
5. Wikipedia, *Starmind (satellite)*, accessed 31 Dec 2026: <https://en.wikipedia.org/wiki/Starmind_(satellite)> (210 kW array, 250 kW peak / 175 kW average compute, 160 m² radiator; secondary source, also in arXiv).
6. Yahoo Finance, *"Musk Wants '300kW of Solar per Satellite' for Starmind, 1.4x the First Design"*, 30–31 Dec 2026: <https://finance.yahoo.com/technology/ai/articles/musk-wants-300kw-solar-per-143754557.html> (quotes Musk's 30 Dec X post: "~300kW of solar per satellite, maybe 400kW").
7. Space Law Journal, *"FCC Reissues SpaceX's Starmind Licence: A 2,000 km Ceiling, No More 'Null and Void' and a Reset for the Challenge"*, 31 Dec 2026: <https://spacelawjournal.com/spacex-starmind-reissued-licence-fcc/> (context for the reissue's three changes).
8. Repo files: `apps/web/src/lib/scenario.ts`, `apps/web/src/lib/scheduler.ts`, `apps/web/data/results.json`, `apps/web/data/starlink-snapshot.json`, `docs/SCALING.md`; read-only inspection for §6.
