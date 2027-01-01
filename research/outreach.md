# Penumbra launch outreach — 31 Dec 2026

**DRAFT ONLY. Nothing here has been posted or sent.**
Prepared for Derek / lead. Only file written: `research/outreach.md`. No app code changed.

- **Product:** Penumbra — the orbital dispatch brief
- **Hero line:** The 300 kW upgrade is a scheduling problem.
- **Launch URL:** https://penumbra-web.vercel.app (assumed; confirm the deployed page before posting. All character counts below assume this exact 31-character URL. If it changes, recount.)
- **Release:** interactive briefing + simulator for power-aware dispatch across SpaceX's six FCC-authorized Starmind shells, Dec 31, 2026.

This supersedes the Nov 27 marketing drafts (`marketing/ONE_PAGER.md`, `marketing/LINKEDIN_POST.md`) and the 16-satellite, 6-hour POC figures (0 Wh vs 633 Wh battery draw, 40 jobs). Those were a toy and are not launch material. Do not mix them with the new fleet numbers. The old caution — no claim that SpaceX lacks a scheduler — is still correct; say it once, plainly.

Labels in this file: **[S]** sourced fact · **[SIM]** SIMULATED model output · **[A]** assumption · **[I]** our inference. In public copy, every model number is labelled SIMULATED (or "our model", with the page carrying the SIMULATED badge). Every number in this file is labelled in §1 or §8.

---

## 0. The picks (read this if nothing else)

**Main X post — Variant A, recommended.** 278/280 chars (270 X-weighted), 1M-satellite envelope, 175 GW test, hero line, product name and link.

```text
The 300 kW upgrade is a scheduling problem.

At 210 kW, sun-aware dispatch on 1M Starmind sats: 139.6 GW worst-day — short of 175 GW from 175 kW × 1M. At 300 kW: 199.5 GW, no compute battery draw. SIMULATED.

Penumbra, the orbital dispatch brief: https://penumbra-web.vercel.app
```

**Reply to Musk's Dec 30 post — Reply A, recommended.** 271/280 chars (263 X-weighted). Additive, generous, gives the calculation, states the condition.

```text
The 300 kW bump moves worst-day fleet compute across the six FCC shells from ~140 to ~200 GW. 300 kW clears a 175 GW load (1M sats) by 24.5 GW with sun-aware dispatch and zero compute battery draw — if work can wait for the sun. SIMULATED. https://penumbra-web.vercel.app
```

**Positioning narrative:** §2 primary (5 sentences).
**LinkedIn:** §4 (1,298 chars with 2 hashtags; full text below). **SpaceX note:** §5 — draft only, do NOT send.
**Channels + 60-minute sequence:** §6. **Do not say:** §7. **Sources:** §8.

**Placeholders / fill-ins.** Model-result placeholders are resolved: no `{{...}}` tokens remain in the copy. The values below are orbit-auditor's canonical numbers (`research/orbit-audit/outputs/results.json`; SIMULATED; 10-minute 2027 grid), confirmed by lead at 23:26 ET; model.json was regenerated at 23:27 ET to match (verify the live page). Only non-numeric fields are still blanks:

| Token | Current value | Where it is needed |
|---|---|---|
| `{{LAUNCH_URL}}` | `https://penumbra-web.vercel.app` | every CTA; counts assume 31 chars |
| `{{X_HANDLE}}` | Derek's X handle | posting only (not in copy) |
| `{{AUTHOR_NAME}}` | Derek | first person on LinkedIn + email signature |
| `{{EMAIL}}` | to fill | email note §5 |
| `{{SCREENSHOT}}` | capture after deploy | main post media; see §3.4 |

**Canonical value map (search/replace if the page changes again):** `FLEET_MEAN` 82.0% · `FLEET_MIN` 79.8% (21 Dec 2027) · `SUNLIT_30` 64.6–69.0% · `SUNLIT_SSO` 94.9–98.1% · `AVG_210/300/400` 143.5 / 205.1 / 273.4 GW · `FIRM_210/300/400` 139.6 / 199.5 / 266.0 GW · `HEADROOM_300` 24.5 GW · `SHORTFALL_210` 35.4 GW · `BATT_KT` 397–496 kt (80% DoD) · `PAYLOADS` 3,969–4,961 · `DELTA_210_300` 59.8 GW. **Do not use earlier provisional values** — the audit superseded them. For 400 kW, always add: “only if compute scales with the array; with the published 250 kW compute ceiling, 400 kW = 199.5 GW firm, same as 300.”

---

## 1. The numbers, and what they mean

### 1.1 Sourced inputs

| Fact | Value used | Ref |
|---|---|---|
| Musk, Dec 30, 2026, 14:14:26 UTC, replying to @XFreeze | “We will probably move that up to ~300kW of solar per satellite, maybe 400kW, for reasons that will become obvious in a few weeks.” | [M1] |
| Current Starmind design, published by SpaceX | 210 kW solar array; 250 W/m² array power density; compute load 175 kW average / 250 kW peak; 160 m² radiator; 75 m span; 30 m height; 75 kW/ton vehicle efficiency | [S1] |
| FCC authorization | up to 1,000,000 satellites; six nominal shells; conditional; current instrument DA 26-1384 (28 Dec 2026), reissuing DA 26-1273 (25 Nov 2026) | [F1] |
| Six nominal shells (altitude / inclination) | 550–568 km / 26–32° · 565–585 km / 97.7° · 686–718 km / 30° · 707–744 km / 97.2° · 946–978 km / 30° · 967–1,002 km / 99.4° | [F1] |
| SSO local times (SpaceX plan) | “multiple dawn-dusk or dusk-dawn local time of the ascending node (LTAN) orbits”; exact times not published | [F2] |
| Fleet allocation used in the model | 83,414 / 83,414 / 206,411 / 206,411 / 210,175 / 210,175; 1M total; proportional to filed per-shell maxima (Table 1 of Pallotta, arXiv preprint) | [P1] |
| Deployment milestones | 1 satellite by 25 Nov 2033; 10% by 25 Nov 2035; 50% by 25 Nov 2038; 1,000,000 by 25 Nov 2040 | [F1] |
| Viability caveat | Ars Technica: the FCC grant “does not establish that orbital data centers are technically or economically viable” | [A1] |
| 175 GW fleet load | derived shorthand: 1,000,000 × 175 kW average compute = 175 GW. A scenario, not a demand forecast. | [S1] + arithmetic [A] |
| 100 t Starship payload | assumed only for the battery illustration; not a SpaceX spec | [A] |

### 1.2 SIMULATED model outputs

Canonical values: orbit-auditor's independent 2027 run (`research/orbit-audit/outputs/results.json`; SIMULATED/PROJECTED; 10-minute grid), confirmed by lead 23:26 ET. model.json was regenerated 23:27 ET to match. The prior model.json run was 0.10–0.15 pp low on sunlight, 0.2–0.5 GW low on firm capacity, and used a 100% DoD battery illustration; do not use its numbers.

| Quantity | 210 kW array | 300 kW array | 400 kW array |
|---|---|---|---|
| Compute at 175/210 yield, 1M sats (full sun) | 175.0 GW | 250.0 GW | 333.3 GW (uncapped) |
| Annual-mean fleet capacity | 143.5 GW | 205.1 GW | 273.4 GW |
| Worst-day capacity (“firm”) | 139.6 GW | 199.5 GW | 266.0 GW (uncapped) |
| Headroom vs 175 GW load | −35.4 GW | **+24.5 GW** | +91.0 GW |
| Headroom vs 250 GW peak load | −110.4 GW | −50.5 GW | +16.0 GW |
| Worst-day with the published 250 kW compute ceiling | — | — | **199.5 GW** (same as 300) |

- **400 kW is conditional.** 266.0 GW holds only if compute scales with the array at the 175:210 yield (which gives 333.3 kW compute/sat, above the published 250 kW peak). Keep the published 250 kW compute ceiling and 400 kW gives 199.5 GW firm — no better than 300 kW. Independently, 400 kW at 250 W/m² needs 1,600 m² of array — over the 1,500 m² array-area envelope in SpaceX's Sept 16 letter (300 kW = 1,200 m²); the page flags this (~267 W/m² would be needed). Never cite 400 kW without these qualifications.
- Fleet sunlit fraction: **82.0% annual mean; 79.8% worst day (21 Dec 2027)**; max 83.4% (16 Aug 2027).
- Three ~30° shells: **64.6–69.0%** annual-mean sunlit (64.60 / 66.37 / 69.00%).
- Three modeled dawn-dusk sun-synchronous shells: **94.9–98.1%** annual-mean sunlit (94.9 / 96.4 / 98.1%).
- 210→300 kW adds **+59.8 GW** worst-day capacity; 300→400 kW adds **+66.5 GW**, only if compute scales with the array (else 0).
- Sun-aware routing vs pinned-to-orbit at 300 kW, 175 GW load: **+31.5 GW average served** and **+35.4 GW worst-day served** (not the same as the 24.5 GW firm headroom). [SIM]
- Battery illustration: 175 kW per satellite held through each satellite's own worst 2027 eclipse across all 1M sats, at 80% usable depth of discharge, pack level 200–250 Wh/kg: **79.4 GWh usable / 99.2 GWh nameplate → 397–496 kt**, about **3,969–4,961 Starship-class payloads at an assumed 100 t** each. Pack only; no thermal, aging or bus margin. [SIM + A]
- Sensitivity, Shell 4 read literally at 97.2° (not sun-synchronous at that altitude; uncapped 400): nodes uniform (mean 77.9%, min 76.5%; firm 300 = 191.1 GW; firm 400 = 254.8 GW) or drifting from a 06:00/18:00 start (mean 80.1%, min 75.5%; firm 300 = 188.8 GW; firm 400 = 251.7 GW). Both still clear 175 at 300 and 250 at 400. Headline uses Shell 4 at 98.263°.
- Conical-umbra check: fleet mean +0.17 pp vs cylindrical shadow baseline (orbit-auditor). Does not change any rounded claim.

**Definitions used in copy (say these, or avoid the words):**
- **“Firm” / worst-day capacity** = the minimum over 2027 of the fleet sunlit fraction (79.8%; worst-day mean on 21 Dec 2027, equal to the instantaneous minimum within 0.001 pp) × full-sun fleet compute at the 175:210 compute-to-solar yield assumption (175 kW average compute from the 210 kW array). It assumes globally routable, deferrable jobs and zero compute battery draw. **A planning envelope, not an operational SLA.**
- **“Annual mean”** = mean fleet sunlit fraction over 2027 (82.0%) × full-sun fleet compute.
- **Fleet** = all 1,000,000 authorized slots, allocated across the six shells as above, evaluated against 2027 sun geometry. **A full-fleet design envelope, not a 2027 deployment forecast.**
- **Compute yield** = 175 kW average compute per 210 kW array = 83.3%, held constant for 300 and 400 kW. That makes 300 kW solar ≈ 250 kW compute, not 300 kW; 400 kW would need the published 250 kW compute ceiling lifted. [A, derived from S1]
- **175 GW load** = 1M × 175 kW average compute; a shorthand scenario, not a forecast. [A]
- **400 kW qualification** = 400 kW = 266.0 GW only if compute scales with the array; with the 250 kW compute ceiling held, 400 kW = 199.5 GW firm (same as 300 kW).

**What the simulator actually is.** A fleet-level capacity envelope: six shells, 2027 sun geometry, a daily sunlit-fraction curve, 210/300/400 kW array scenarios, a 50–250 GW demand slider, a sun-aware dispatch vs pinned-to-orbit baseline comparison, and the battery illustration. It does **not** simulate individual jobs, queues, deadlines, latency, thermal, downlink, ISL routing, or failures; “deferrable” is an assumption, not a scheduling algorithm. Call it an open briefing + dispatch simulator or a policy testbed, not a scheduler.

**Not modeled** (from the model’s own assumptions): thermal transients or radiators; array degradation; link budget or ground downlink; ISL capacity/routing; failures; survival loads; battery cycle life; costs; launch mass; demand forecast; deployment schedule. Circular orbits at shell mid-altitude, no drag/J2/eccentricity/inclination spread; 2027 low-precision Meeus sun; cylindrical Earth shadow; 30° shell nodes uniform in longitude (360 samples/day); SSO at dawn-dusk local times 06:00/18:00 ±10° (not published); Shell 4 at 98.2° (order lists 97.2°).

**Audit state (23:26 ET).** Canonical = orbit-auditor's independent run (`research/orbit-audit/outputs/results.json`): 10-minute grid, 2027 sun, cylindrical shadow, 30° uniform RAAN, SSO 06:00/18:00 anchors ±10°, Shell 4 corrected to 98.263°. Lead confirmed these; model.json was regenerated at 23:27 ET. Verify the live page shows the §1.2 values; if the page is still the earlier 23:17 run (superseded), the copy will not match it.

---

## 2. Positioning narrative

### 2.1 Primary — 5 sentences (use this)

> The 300 kW upgrade is a scheduling problem. Penumbra is an open briefing and dispatch simulator for Starmind, built on the six shells in the FCC's current order. We propagate those shells through 2027 sun geometry: the three ~30° shells are sunlit 64.6–69.0% of the year, the modeled dawn-dusk sun-synchronous shells 94.9–98.1%, and the full 1M-satellite envelope 82.0% on average and 79.8% on its worst day. With SpaceX's published 175 kW average compute and 210 kW array, sun-aware dispatch and zero compute battery draw, 210 kW per satellite supports 139.6 GW of worst-day capacity, 300 kW 199.5 GW, and 400 kW 266.0 GW only if compute scales with the array — the published 250 kW compute ceiling caps 400 kW at 199.5 GW. Penumbra is a policy testbed for the question those numbers leave open — whether enough latency-tolerant work can wait for the sun — not a claim that SpaceX lacks a scheduler.

Every number after the first two sentences is SIMULATED except the published 175 kW / 210 kW / 250 kW design specs [S1]; the 1M envelope is all authorized slots, not a deployment forecast. "Worst-day capacity" is the §1.2 definition; keep the definition nearby whenever this text is reused.

### 2.2 Short — 3 sentences (press boilerplate)

> Penumbra is an open briefing and dispatch simulator for power-aware scheduling across Starmind's six FCC shells. In our SIMULATED 2027 sun geometry, the three ~30° shells are sunlit 64.6–69.0% of the year, the modeled dawn-dusk sun-synchronous shells 94.9–98.1%, and the full 1M-satellite envelope 82.0% on average and 79.8% on its worst day; applying the 175:210 ratio to SpaceX's published 175 kW average compute and 210 kW array, and assuming zero compute battery draw, worst-day capacity is 139.6 GW at 210 kW per satellite, 199.5 GW at 300 kW, and 266.0 GW at 400 kW only if compute scales with the array (a 250 kW compute ceiling caps 400 kW at 199.5 GW). The 300 kW upgrade is a scheduling problem because those numbers hold only if enough latency-tolerant work can wait for the sun.

### 2.3 One-liners

- **Hero support (for a deck or quote):** “The 300 kW upgrade is a scheduling problem: 300 kW per satellite clears a 175 GW fleet load by 24.5 GW on the worst day of 2027, if the work can wait for the sun (SIMULATED).”
- **Bio:** “Penumbra — the orbital dispatch brief. An open simulator for sun-aware dispatch across Starmind's six FCC shells; 1M authorized slots, 2027 sun, 175:210 compute yield, every result SIMULATED.”
- **Musk-bar test sentence:** “At 300 kW per satellite, Starmind's six FCC shells hold 199.5 GW of worst-day, zero-battery compute across the 1M-satellite envelope — ~60 GW more than 210 kW and 24.5 GW above a 175 GW fleet load; SIMULATED on public orbit geometry.”

### 2.4 Why this voice

- The hero line is a claim, not an adjective. Three of the five sentences carry numbers; the other two carry the thesis and the disclaimer.
- No “excited”, “revolutionary”, “game-changing”, “the future of compute”, “unlock” or “obviously”. No flattery of Musk. No claim about what SpaceX does or does not do internally.
- “Worst-day capacity” is used instead of bare “firm” so a non-utility reader can follow; when “firm” appears (thread, reply) it is defined as worst-day, zero compute battery draw, deferrable.
- 400 kW is never quoted without its condition: it adds ~66 GW only if compute scales past the published 250 kW compute ceiling; with the ceiling held, 400 kW equals 300 kW.
- We do **not** use “Starmind's numbers only close when compute follows the sun”: the model does not price capex, launch, or operations, so “close” would be a financial claim we cannot support. The hero line is the supported version.

---

## 3. X / Twitter

Character counts below are Python `len()` (code points) against the exact URL. “X-weighted” replaces the URL with 23 characters (X's t.co count). Raw counts are the conservative test. No hashtags on X. One image per main post; no link in the image. Post from the author's account.

### 3.1 Main launch post — 3 variants (use A)

**A — recommended. 278/280 chars raw · 270 X-weighted.**
The 175 GW test: 210 kW misses it, 300 kW clears it. Hero line, ~60 GW shape, product name, link.

```text
The 300 kW upgrade is a scheduling problem.

At 210 kW, sun-aware dispatch on 1M Starmind sats: 139.6 GW worst-day — short of 175 GW from 175 kW × 1M. At 300 kW: 199.5 GW, no compute battery draw. SIMULATED.

Penumbra, the orbital dispatch brief: https://penumbra-web.vercel.app
```

**B — capacity comparison, six shells named. 279/280 raw · 271 X-weighted.**
Use if you prefer the cleaner 139.6→199.5 comparison and want "six shells" in the first line.

```text
The 300 kW upgrade is a scheduling problem.

Our SIMULATED Starmind model (1M sats, six shells): sun-aware dispatch, zero compute battery draw, 199.5 GW worst-day capacity at 300 kW/sat vs 139.6 GW at 210 kW.

Penumbra, the orbital dispatch brief: https://penumbra-web.vercel.app
```

**C — duty-cycle first. 275/280 raw · 267 X-weighted.**
Use if the sunlight spread (64.6–98.1%) is the hook you want to lead with.

```text
Starmind's six FCC shells are sunlit 64.6–98.1% of the year.

SIMULATED 1M-satellite model: sun-aware dispatch, zero compute battery draw → 199.5 GW worst-day capacity at 300 kW/sat vs 139.6 GW at 210 kW.

Penumbra, the orbital dispatch brief: https://penumbra-web.vercel.app
```

**Why A:** it uses the lead's hero line, the 175 GW test that the page itself leads with, both endpoints (210 and 300), the assumption that makes it legitimate ("no compute battery draw"), the SIMULATED label, and the link. It is at 278 chars; the URL is the only variable. If the URL changes, trim `the ` before "orbital dispatch brief" or change `no compute battery draw` to `no compute batteries` to recover space.

### 3.2 Optional thread — 5 posts (1/5 is a slightly trimmed main A + numbering)

Post as one chain. The opener is 278/280 raw; each reply is under 280. The opener is the main post with "the" dropped before "orbital dispatch brief" to make room for `1/5`.

**1/5 — threshold. 278/280 raw.**
```text
The 300 kW upgrade is a scheduling problem.

At 210 kW, sun-aware dispatch on 1M Starmind sats: 139.6 GW worst-day — short of 175 GW from 175 kW × 1M. At 300 kW: 199.5 GW, no compute battery draw. SIMULATED.

Penumbra, orbital dispatch brief: https://penumbra-web.vercel.app
1/5
```

**2/5 — the six shells do not share a sun. 271/280.**
```text
The six FCC Starmind shells don't share a sun. SIMULATED 2027 sun: 30° shells sunlit 64.6–69.0% of the year; dawn-dusk sun-synchronous shells 94.9–98.1%; fleet 82.0% mean, 79.8% worst day (21 Dec). SSO planes modelled at dawn-dusk LTAN; exact local times unpublished. 2/5
```

**3/5 — the arithmetic and the definition. 258/280.**
```text
Using SpaceX's published 175 kW average compute and 210 kW array, scaled to 1M sats: 210 kW → 143.5 GW avg / 139.6 GW worst day; 300 → 205.1 / 199.5. 'Firm' = worst-day, zero compute battery draw, deferrable jobs. 175 GW clears at 300 by 24.5. SIMULATED. 3/5
```

**4/5 — the storage counterfactual. 274/280.**
```text
The alternative is storage: holding 175 kW per satellite through its own worst 2027 eclipse would take ~397–496 kt of packs (200–250 Wh/kg, pack only, 80% DoD) — ~3,969–4,961 Starship payloads at 100 t. Sun-aware dispatch needs none of that, if work can wait. SIMULATED. 4/5
```

**5/5 — the toy, and the boundaries. 273/280.**
```text
Penumbra, the orbital dispatch brief, is the simulator: set a firm load (50–250 GW), pick 210/300/400 kW, and watch the 2027 worst-day curve. Public orbits, declared assumptions, all SIMULATED. No claim about SpaceX's internal scheduler. https://penumbra-web.vercel.app 5/5
```

**Optional extra replies (not part of the 5-post count):**

*Show your work — 279/280:*
```text
Sources: FCC DA 26-1384; SpaceX Starmind page; Musk's Dec 30 post; Pallotta arXiv:2612.18584 (shell allocation). Model: 2027 sun, circular orbits, cylindrical shadow, dawn-dusk SSO assumed, Shell 4 at 98.2° (order 97.2°), 175:210 yield. SIMULATED. https://penumbra-web.vercel.app
```

*Limits — 269/280 (post if people ask what is missing):*
```text
Method: 1M authorized slots over six FCC shells; 2027 sun geometry; circular orbits; cylindrical shadow; SSO modelled dawn-dusk; Shell 4 at 98.2° (order: 97.2°); 175:210 yield held constant; no thermal/downlink/survival loads. SIMULATED. https://penumbra-web.vercel.app
```

*400 kW caveat — 235/280 (post whenever the 400 kW output is cited):*
```text
400 kW caveat: 266.0 GW firm holds only if compute scales with the array. Keep the published 250 kW compute ceiling and 400 kW is 199.5 GW — the same as 300 kW. Everything SIMULATED; details on the page: https://penumbra-web.vercel.app
```

### 3.3 Reply to Musk's Dec 30 post — 3 variants (use Reply A)

Reply under [his post](https://x.com/elonmusk/status/2138277535976931511), once. No extra @-mention (the reply attaches). The aim is to add a calculation and a condition, not to correct or one-up him. Keep it generous: the 300 kW bump is treated as the thing that moves the number.

**Reply A — recommended. 271/280 raw · 263 X-weighted.**
```text
The 300 kW bump moves worst-day fleet compute across the six FCC shells from ~140 to ~200 GW. 300 kW clears a 175 GW load (1M sats) by 24.5 GW with sun-aware dispatch and zero compute battery draw — if work can wait for the sun. SIMULATED. https://penumbra-web.vercel.app
```

**Reply B — duty-cycle first. 277/280 raw · 269 X-weighted.**
```text
The six FCC shells aren't one sun. 30° shells are sunlit 64.6–69.0% of the year; dawn-dusk sun-synchronous shells 94.9–98.1%. Sun-aware dispatch across all six turns 300 kW/sat into ~199.5 GW worst-day capacity vs ~139.6 GW at 210 kW. SIMULATED. https://penumbra-web.vercel.app
```

**Reply C — storage contrast, no link. 277/280.**
```text
At 300 kW/sat, holding 175 kW through eclipse on batteries takes ~397–496 kt of packs across 1M sats (pack only, 80% DoD; ~3,969–4,961 Starship payloads at 100 t). Sun-aware dispatch gets 199.5 GW worst-day capacity with zero compute battery draw — if work can wait. SIMULATED.
```

**Why A:** it opens by crediting the bump with the delta (~60 GW), lands the concrete threshold test (175 GW; 24.5 GW headroom), states the one condition (work can wait for the sun), and labels the result SIMULATED. B is the strongest alternative if you want the sunlight duty-cycle number in the reply itself. C is the most "gotcha"-shaped; use it only as a follow-up thread, not the first reply.

**Reply arithmetic check (not posted):**
- 1M × 175 kW = 175 GW. At 300 kW: 300 × 175/210 = 250 kW compute/sat → 250 GW full-sun; × 0.7980 worst-day sunlit = **199.5 GW** → 24.5 GW above 175 GW. At 210 kW: 175 GW full-sun × 0.7980 = **139.6 GW**, 35.4 GW short.
- 210→300 kW: +90 kW solar × 175/210 = +75 kW compute/sat → +75 GW full-sun × 0.7980 = **+59.8 GW** worst-day.
- 400 kW (uncapped): 400 × 175/210 = 333.3 kW compute/sat → 333.3 GW full sun × 0.7980 = **266.0 GW**. With the published 250 kW compute ceiling: 250 GW × 0.7980 = **199.5 GW**, same as 300 kW.
- Audit worst-day sunlit fraction = 79.80%; 300 kW / 175 GW headroom = 199.50 − 175 = 24.50 → 24.5; 210 kW shortfall = 175 − 139.65 = 35.35 → 35.4.
- “~140 → ~200” is a +59.8 GW move; “~60 GW” is the rounded phrasing.

**Timing:** post after the launch post has been live for a few minutes (T+5 in §6). Reply once. Do not quote-post, do not send a follow-up if unanswered, and do not engage hostile replies in his thread.

### 3.4 Media and alt text

- **Image (main post + LinkedIn):** one 16:9 screenshot (1600×900) of the page hero + the 300 kW test cards, with the SIMULATED badge visible. No text overlays; no arrows; no "BREAKING". Own screenshot only (rights clear).
- **Alt text:** “Penumbra — the orbital dispatch brief. A dark orbital map and a SIMULATED panel: at 210 kW the 1M-satellite Starmind fleet holds 139.6 GW on its worst day, short of 175 GW; at 300 kW it holds 199.5 GW with zero compute battery draw.”
- Do not use SpaceX's satellite render or logo in the image. Do not fake a UI state; screenshot whatever the deployed page shows.
- Optional 20–30s silent screen recording for a follow-up post next week; not for launch night.

### 3.5 Posting mechanics (reminders)

- No hashtags on X. No "@" mentions in the main post. Link directly to the page.
- Use the plain URL; do not add UTM to X (it pushes the raw count over on A; X counts links as 23 anyway). Add `?utm_source=linkedin` only if you accept recounting LinkedIn.
- Pin the thread, not a reply. Reply to substantive comments for the first 2 hours; do not argue.
- Corrections: reply with the correction and say what changed. Do not silently edit numbers; if a number is wrong and the post is already quoted, delete only after posting the corrected version.
- If you post the 5-post thread, do not also publish main A separately — the thread opener is the main post.

---

## 4. LinkedIn (Derek's personal profile)

**Limit 1,300 characters. This draft is 1,298 with hashtags (1,269 without).** First person; assumes Derek is the author. Post from the personal profile, not the BuildUseful page first. (Old plan's reach rationale still holds; keep the page for a day-later reshare.)

```text
The 300 kW upgrade is a scheduling problem.

Musk said on Dec 30 that Starmind satellites will probably move to ~300 kW of solar, maybe 400 kW. The FCC's six shells do not see the same sun: in our SIMULATED 2027 model, the three ~30° shells are sunlit 64.6–69.0% of the year, and the modelled dawn-dusk sun-synchronous shells 94.9–98.1%. Fleet mean 82.0%; worst day 79.8% (21 December).

Using SpaceX's published 175 kW average compute / 210 kW array and a sun-aware schedule with zero compute battery draw: across the 1M-satellite design envelope, 210 kW per satellite gives ~139.6 GW of worst-day capacity, 300 kW ~199.5 GW. 400 kW projects ~266.0 GW only if compute scales with the array; at the published 250 kW compute ceiling, it equals 300 kW. At 300 kW, a 175 GW fleet load clears by 24.5 GW. Storage instead: holding 175 kW through each satellite's worst eclipse takes ~397–496 kt of packs (200–250 Wh/kg, 80% DoD), SIMULATED.

I built Penumbra to make those assumptions testable: an interactive briefing + simulator for power-aware dispatch. Set a load, switch the array, watch the 2027 curve. Public orbit geometry, declared assumptions, every result SIMULATED — not a claim about SpaceX's internal scheduling.

Test a policy: https://penumbra-web.vercel.app

#Starmind #OrbitalComputing
```

**First comment (post immediately; also the place for assumptions if you move the link there):**
> Method + sources: FCC order DA 26-1384 (six shells, 1M cap); SpaceX Starmind page (210 kW array; 175 kW average / 250 kW peak compute); Musk, Dec 30; Pallotta arXiv:2612.18584 for the per-shell allocation. Model: 2027 sun, circular orbits, cylindrical shadow, 30° nodes uniform, SSO planes modelled at dawn-dusk LTAN 06:00/18:00 ±10° (exact times unpublished), Shell 4 at 98.2° (order lists 97.2°), 175:210 yield held constant. Not modelled: thermal, downlink, ISL routing, survival loads, degradation. Everything SIMULATED. Link: https://penumbra-web.vercel.app

**Notes:**
- 2 hashtags only; do not add more. If you want the older "link in first comment" playbook, cut the final line `Test a policy: URL` from the body and put it in the first comment; the body then reads at 1,250 chars with hashtags (a 48-char saving). The body is already under 1,300 with the link — but only 2 chars of headroom, so do not add words without cutting elsewhere.
- The "local times unpublished" caveat is in the first comment. Do not add "(SSO local times modelled)" to the body: the draft is 1,298 chars, so that would exceed 1,300. The first comment carries it, and the page carries the full method.
- Hashtag choices: #Starmind #OrbitalComputing. (#SpaceInfrastructure / #DataCenters are broader and more crowded; old plan's three-tag set is not needed.)
- No @-tags of SpaceX, Musk, Google, FCC staff, or reporters. If a friend in the industry engages, replying is fine.
- If posting at 23:xx ET Dec 31: consider holding the LinkedIn version to 08:00–09:00 ET Jan 1 (see §6 timing note). Do not schedule it more than a day later.

---

## 5. Email / contact note — DRAFT ONLY, DO NOT SEND

Not sent, not scheduled. No relationship, partnership, or endorsement with SpaceX is claimed or implied. Do not guess @spacex.com addresses. The public media contact listed in SpaceX press releases is **media@spacex.com**; **investors@spacex.com** is the IR contact. There is no verified public business-development address; use a warm intro or the contact route on spacex.com. Send only if Derek explicitly decides to.

### 5.1 Press note (short)

**Subject:** Open Starmind power-budget simulator (public orbits, SIMULATED) — for context

> Hi [name],
>
> I built Penumbra (https://penumbra-web.vercel.app), an open briefing and simulator for power-aware dispatch across the six Starmind shells. With public orbit geometry and SpaceX's published 175 kW average compute and 210 kW array, it models 300 kW per satellite as ~199.5 GW of worst-day fleet capacity across the 1M-satellite envelope, vs ~139.6 GW at 210 kW (SIMULATED; assumptions declared).
>
> It is an independent model, not a SpaceX product or forecast, and makes no claim about the company's internal scheduling. If useful, I can share the method and sources.
>
> [Name, email]

### 5.2 Business note (short)

**Subject:** Penumbra — a public simulator for Starmind's platform-power question

> Hi [name],
>
> I'm sharing Penumbra (https://penumbra-web.vercel.app), an open simulator for power-aware dispatch across Starmind's six FCC shells. It models the array question with public orbits and SpaceX's published 175 kW average compute and 210 kW array: under a sun-aware schedule with zero compute battery draw, 300 kW per satellite supports ~199.5 GW of worst-day capacity across the 1M-satellite envelope, vs ~139.6 GW at 210 kW (SIMULATED).
>
> Shared as a public policy testbed, not a claim about your architecture or an ask. Happy to walk through the assumptions if useful.
>
> [Name, email]

**Rules:** no attachments; no press-release language; no embargo; no "excited to announce"; don't send the same note to more than one person at an organization; do not follow up more than once; never DM Musk or tag SpaceX staff. The two drafts above are the only email assets; the "do not send" applies to both.

---

## 6. Channels to notify, and the 60-minute launch sequence

### 6.1 Who to notify

Not a tag list. Use a one-to-one note, a newsletter tip, or a reply to their Starmind coverage. Do not @ a row of names; do not mass-Bcc; do not send press releases. Check the handle/link on the day.

#### A. Closest to the beat — personal notes (T+8; 5–8 sends max)

| Who | Why them | Route |
|---|---|---|
| **Eric Berger** — Ars Technica | Wrote the FCC grant/viability coverage; senior space reporter | @SciGuySpace · arstechnica.com/author/ericberger/ · email tip |
| **Joey Roulette** — Reuters | Spaceflight and policy; news led the Nov 25 grant | @oroulette · Reuters author page |
| **Michael Sheetz** — CNBC | Space + technology, policy audience | @thesheetzt · cnbc.com/michael-sheetz/ |
| **Loren Grush** — Bloomberg | Space reporter; orbital data centers on her beat | @lorengrush |
| **Jeff Foust** — SpaceNews | Policy/commercial space; will read the method | @jeff_foust · spacenews.com/author/jeff-foust/ |
| **Marcia Smith** — SpacePolicyOnline | FCC/space-policy detail; best on the order's conditions | @SpcPlcyOnline · spacepolicyonline.com |
| **Jonathan McDowell** — Harvard-Smithsonian | Orbital data and constellation realism; the right skeptic | @planet4589 · planet4589.org |
| **Stephen Clark** — Ars Technica | Spaceflight/policy; follow-up reporter | @StephenClark1 |
| **Aravind Ravichandran** — TerraWatch Space | Space-economy analyst; power/compute angle | @terrawatchspace · terrawatchspace.com |

Send: one sentence on what it is, the 175 GW result, the link, and "assumptions are on the page". No attachment. If they covered Starmind, reply to that post with a substantive one-liner *then* the link; don't cold-DM a link only.

#### B. Space outlets and newsletters (tip email, T+18)

| Outlet | Route | Note |
|---|---|---|
| **The Orbital Index** | @orbitalindex · orbitalindex.com | No-hype technical weekly; best fit for the method/assumptions angle |
| **Payload** | @payloadspace · payloadspace.com | Space business/policy daily |
| **SpaceNews** | @SpaceNews_Inc · spacenews.com | General space news; tip line |
| **NASASpaceflight** | @NASASpaceflight · nasaspaceflight.com | Starmind/Starship-adjacent audience |
| **SpacePolicyOnline** | spacepolicyonline.com | FCC/space policy; the order details |
| **SpaceQ** | spaceq.ca | Canadian space outlet; covered the Starmind grant |
| **The Space Review** | thespacereview.com | Essays/analysis; a methods piece could land here |
| **Space Frontier Foundation — SSP Bulletin** | spacefrontier.org | Space solar power / energy from space angle |
| **National Space Society** | nss.org | Space solar power community |

#### C. Energy, data-center and AI infrastructure (T+18–25)

| Outlet / voice | Route | Note |
|---|---|---|
| **Data Center Knowledge** | datacenterknowledge.com | Ran “SpaceX Approval Boosts the Push for Orbital Data Centers”, Dec 7, 2026 |
| **Data Center Dynamics (DCD)** | datacenterdynamics.com | Data-center infrastructure; power is their audience |
| **Data Center Frontier** | datacenterfrontier.com | Power/grid/data-center siting |
| **Canary Media** | @canarymediainc · canarymedia.com | Energy/data-center load; strong power reporting |
| **Heatmap News** | @HeatmapNews · heatmap.news | Energy and data-center demand |
| **Volts (David Roberts)** | @drvolts · volts.wtf | Power-sector audience; podcast/newsletter |
| **Latitude Media** | latitudemedia.com | Energy transition + data centers |
| **SemiAnalysis** | @SemiAnalysis_ · semianalysis.com | AI infrastructure; the compute-per-watt crowd |
| **Epoch AI** | @EpochAIResearch · epoch.ai | Compute trends and energy |
| **Import AI (Jack Clark)** | @jackclarkSF · importai.substack.com | AI newsletter; will get the assumption framing |
| **Interconnects (Nathan Lambert)** | @natolambert · interconnect.ai | AI research/industry |
| **Latent Space** | @latentspacepod · latent.space | AI engineering audience |

#### D. Optional analysts / academics (only with a real reason; no blast)

Caleb Henry (Quilty Space; satellite finance) · Tim Farrar (TMF Associates; satellite comms economics) · Brian Weeden (Secure World Foundation; space policy/sustainability) · Moriba Jah (UT Austin / Privateer; orbital sustainability) · Hugh Lewis (Univ. of Southampton; orbital debris) · Aaron Boley (UBC; constellations) · Jonathan Koomey (energy and data centers) · Jesse Jenkins (Princeton; power systems) · Simon Willison (AI tooling). Use the site/author contact route; don't guess emails. These are "if it is genuinely relevant to their work" names, not a target list.

#### E. Communities (post, disclose, check rules first)

- **Hacker News** — `Show HN: Penumbra – sun-aware dispatch simulator for Starmind's orbital compute` via news.ycombinator.com/submit. Put a top-level comment with method/sources/limits. Best at 09:00–10:00 ET Jan 1, not NYE.
- **Lobsters** — lobste.rs (tag science/space; technical audience; no self-promo runs).
- **Reddit** — r/space, r/SpaceXLounge, r/Starlink. Use a text post, disclose you built it, follow each subreddit's rules; r/space is strict on self-promotion. One subreddit, not all three at once.
- **NASA Spaceflight Forum** — forum.nasaspaceflight.com; the Starmind thread is where the detail people are.
- **The Space Devs** — thespacedevs.com (Discord/community); technical space group.
- **Bluesky** — bsky.app; many space reporters are there. Post the main text + link, find the space/science feed via starter packs.
- **LinkedIn** — own profile; the post itself. Relevant groups: space industry and data-center infrastructure.

**Do not notify:** Musk fan/aggregator accounts, anonymous "space news" hype accounts, engagement farmers, SpaceX employees' personal accounts, or any blanket @-list. Do not DM a reporter more than once.

### 6.2 60-minute launch sequence

**Timing note.** It is late evening ET on Dec 31. If T0 is before midnight, the X post catches US night owls, Europe on Jan 1 morning and Asia in the afternoon. LinkedIn is better held for **08:00–09:00 ET Jan 1** and HN for **09:00–10:00 ET Jan 1**. If the deploy is not verified by ~23:45 ET, slip the whole sequence to the morning rather than rush. All times ET, relative to **T0 = first X post**.

| T | Action | Owner | Detail |
|---|---|---|---|
| **T−30** | Freeze | build | Deploy the final page. Confirm `https://penumbra-web.vercel.app` returns 200, loads on phone + desktop, and shows the current model numbers. Check SIMULATED badges, method, sources, no placeholder copy. Record the deployed time. |
| **T−20** | Verify numbers vs page | lead + Derek | Check the headline numbers in §1.2 against the rendered page (82.0 / 79.8; 64.6–69.0; 94.9–98.1; 139.6 / 199.5 / 266.0 uncapped, 199.5 capped). Confirm “firm/worst-day” definition and the 400 kW ceiling/area qualifications are visible. If the page is still the old run, stop and regenerate before posting. |
| **T−15** | Preflight | Derek | Copy from this file; run the count check; open X, LinkedIn, HN in separate tabs; confirm logins/2FA. No UTM on X. No accidental @ or hashtag. |
| **T−10** | Asset | Derek | Take the 1600×900 screenshot with SIMULATED visible; add the §3.4 alt text. Optional 20s clip (not for launch night). |
| **T−5** | Stage | Derek | Compose the 5-post thread as a chain (or main A alone). Check link preview. Do not schedule yet. |
| **T0** | Publish X | Derek | Publish thread 1/5–5/5 (or main A). Pin. Do not edit. |
| **T+1** | Pin + sources | Derek | Check link preview and that 1/5 is the thread head. Post the “show your work” reply if you want it visible; leave pinned post as the thread. |
| **T+2** | LinkedIn | Derek | Publish the personal-profile post (§4) and immediately post the first comment with method/sources. |
| **T+3** | Bluesky | Derek | Cross-post the main text + link. No hashtag stack. |
| **T+5** | Reply to Musk | Derek | Reply A under the Dec 30 post. One reply. No extra @. Do not quote-post. |
| **T+8** | Personal notes, wave 1 | Derek | Five short notes, one-to-one: Berger, Roulette, Sheetz, Grush, Foust (or whoever is most relevant). Number first, link, offer method. No attachments. |
| **T+12** | Communities | Derek | Show HN (now, or hold to 09:00 ET Jan 1); one Reddit text post; NASA Spaceflight Forum; The Space Devs. Disclose author; one post each; check rules. |
| **T+18** | Newsletter tips | Derek | The Orbital Index, Payload, SpaceNews, TerraWatch, Canary/Heatmap, DCD. Four lines: what, one number, link, assumptions. |
| **T+25** | First engagement pass | Derek | Answer every substantive comment on X/LinkedIn/HN; correct errors in a reply; credit good critiques. |
| **T+35** | Limits reply | Derek | If people ask what is missing (they will), post the “limits” reply from §3.2, plus the 400 kW caveat if 400 comes up. Link to method. No defensiveness. |
| **T+45** | Metrics log | Derek | Screenshot impressions/clicks/replies per channel; note top 3 questions and top 3 criticisms. |
| **T+60** | Stop | Derek | No more posting, tagging, or DMs tonight. Set a check for T+3h and a Jan 1 08:30 ET reminder. |

**After the hour (next 24–72h):**
- **08:30–09:30 ET Jan 1:** if held, post HN and LinkedIn; send any remaining newsletter tips. Reply to overnight comments.
- **Do not** re-post the same numbers as news. One follow-up only if there is a new result/sensitivity (e.g. the Shell 4 literal reading); otherwise answer questions.
- **Do not send** the SpaceX note (§5); it is a draft for Derek's decision. If a reporter asks for comment, share the link and method, not speculation.
- Keep the page's SIMULATED label and methodology links stable; if the audit prompts a page change, correct the post by reply and note the change.

---

## 7. Things NOT to say

### 7.1 About SpaceX and Starmind

| Do not say | Why | Say instead |
|---|---|---|
| “SpaceX has no scheduler / hasn't thought about eclipse-aware scheduling.” | No evidence; we did not examine internal systems. | “An open model of what sun-aware dispatch does on the published shell geometry; no claim about SpaceX's internal scheduling.” |
| “SpaceX should use this / we're working with SpaceX / SpaceX reviewed it.” | No relationship or endorsement. | “Independent public model. No affiliation.” |
| “Starmind is approved / live / launching in 2027 / will have 1M satellites in orbit.” | Conditional authorization; milestones are 2033–2040; the 1M fleet is a design envelope. | “The FCC's current order authorizes up to 1M slots; we model the full-fleet envelope, not a deployment forecast.” |
| “300 kW / 400 kW is Starmind's spec.” | Musk said “probably” and “maybe” on Dec 30; published design is a 210 kW array. | “Musk's Dec 30 300 kW (or 400 kW) case.” |
| “300 kW of solar = 300 kW of compute.” | At the 175:210 yield assumption, 300 kW solar ≈ 250 kW compute; 210 kW → 175 kW average. | “At our 175:210 compute-to-solar yield assumption, 300 kW solar is ~250 kW compute.” |
| “Dawn-dusk SSO is eclipse-free / always sunny.” | SSO shells still have solstice eclipse seasons: 94.9–98.1% mean sunlit; worst satellites in the SSO shells (S2/S4/S6) see 23.3 / 20.3 / 16.7-minute eclipses. | “Modelled dawn-dusk sun-synchronous shells are sunlit 94.9–98.1% of the year — not eclipse-free.” |
| “The fleet sunlit fraction is flat through the year.” | Annual range 79.8–83.4% (3.6 pp), driven by the SSO half. | “82.0% annual mean; 79.8% worst day, 83.4% best day.” |
| “2027 is when the 1M-satellite fleet exists / it is a 2027 forecast.” | The full 1M milestone is 2040; 2027 is only the solar-geometry year applied to a hypothetical full fleet. | “2027 sun geometry applied to the full 1M-satellite design envelope — not a deployment forecast.” |
| “175:210 is a published SpaceX efficiency spec.” | 175 kW average compute and 210 kW are published; the 83.3% yield is our assumption. | “Our 175:210 compute-yield assumption, based on SpaceX's published 175 kW average compute and 210 kW array.” |
| “DA 26-1273 is the current order.” | DA 26-1273 was rescinded and reissued as DA 26-1384 on 28 Dec 2026. | “FCC order DA 26-1384 (reissue of DA 26-1273).” |
| “175 kW is the solar array.” | 175 kW is average compute; 210 kW is the array. | “175 kW average compute on a 210 kW array.” |
| “All six shells are fully granted/final.” | Current order is conditional; four of six shells are above 600 km, where debris/disposal conditions apply; an application for review was filed. | “The six nominal shells in the FCC's current order”; footnote the conditions. |
| “Musk's ‘reasons’ are [X].” | We don't know. | Don't speculate. Quote the sentence and stop. |
| “This proves orbital data centers are viable / cheaper / the answer.” | Cost is outside the model; Ars Technica notes the FCC grant doesn't establish viability. | “This tests capacity, not economics.” |
| “400 kW just adds another ~66 GW.” | Only if compute scales with the array at 175:210; at the published 250 kW compute ceiling, 400 kW = 199.5 GW — no better than 300 kW. | “400 kW projects 266.0 GW only if compute scales; capped at the published 250 kW ceiling, it equals 300 kW.” |
| “Starmind's numbers only close when compute follows the sun.” | “Close” is a financial claim we do not model. | “The 300 kW upgrade is a scheduling problem.” |
| “Starmind = Starlink / uses Starlink V3 / 1 Tbps.” | Separate FCC application; link capacity is not in this model. | Don't conflate. |

### 7.2 About our model and numbers

| Do not say | Why | Say instead |
|---|---|---|
| “Measured / real / telemetry / from SpaceX data.” | It is a public orbital model with declared assumptions. | “SIMULATED from public orbit geometry and declared assumptions; not SpaceX data.” |
| “Open source / the repo is public.” | The repo was private as of the old plan; “open” here means a public web briefing. Only say open source if it is actually released. | “A public briefing and simulator.” |
| “Our simulator schedules jobs / simulates queues, latency, deadlines.” | Fleet-level capacity envelope; deferrable work is assumed. | “Fleet-level dispatch envelope; deferrable, globally routable work assumed.” |
| “Firm = guaranteed / baseload / 24-7.” | It is worst-day fleet capacity under an assumption set, not an SLA. | “Worst-day capacity (minimum over 2027 of the fleet sunlit fraction × compute nameplate), assuming deferrable work and zero compute battery draw — a planning envelope, not an SLA.” |
| “Zero batteries at all.” | Only zero *compute* battery draw is modeled; survival/thermal loads etc. are omitted. | “Zero compute battery draw in the model.” |
| “We modelled thermal, downlink, ISL routing, radiation, failures.” | None are in the model. | “Not modelled: thermal, downlink, ISL routing, survival loads, degradation, failures.” |
| “397–496 kt / 3,969–4,961 payloads is a SpaceX design requirement.” | Illustrative, pack only, 80% DoD, 200–250 Wh/kg, 100 t assumed, each satellite's own worst eclipse. | “Our illustrative pack mass, with the assumptions on the page.” |
| “Starship launches required.” | It is payload-equivalent mass at an assumed 100 t, pack only; a payload is not a launch. | “~3,969–4,961 Starship-class payloads at an assumed 100 t each — pack mass only.” |
| “175 GW is Starmind's demand / a forecast.” | 1M × 175 kW is a shorthand scenario, not a forecast. | “The 175 GW shorthand (1M × 175 kW average compute) — a scenario, not a forecast.” |
| “The fleet produces 199.5 GW at every moment / this is a 2027 forecast.” | Worst-day capacity is an annual low; 2027 is sun geometry, full fleet is a design envelope. | “Worst-day capacity in 2027 sun geometry across the full 1M-satellite envelope — not a deployment forecast.” |
| “82% / 64.6–69.0% are SpaceX numbers.” | SIMULATED from orbit geometry and assumptions. | “Our SIMULATED 2027 sun model.” |
| “100% firm / zero risk.” | No; envelope, assumptions. | State the definition and the assumption. |
| Cost figures: “$X/kWh, $Y/token, TWh/yr, emissions, capex, exaflops, launch cost.” | Not modeled, not sourced. | Don't use any cost/energy-total/exaflops figures. |

### 7.3 Old numbers and unsupported claims — never use

- **Old toy POC:** 0 Wh vs 633 Wh battery draw; 16 satellites; 40 jobs; 6 h; 2,667 Wh solar; 57 stalled satellite-steps. Superseded; do not mix with fleet numbers.
- **“~8× solar yield”** and **“near-constant sunlight”** — no independent source; do not use (old RESEARCH.md caveat).
- **1M-satellite render performance** (15.6 fps, etc.) — unrelated; do not use.
- **Google's 1 kW / four TPUs / 20 minutes** — sourced in the old research, but not part of the new hook; if used, cite it; don't imply Starmind has the same constraint.
- Any **“Starmind has 1M satellites”** present tense; any **launch date** not in FCC milestones; any **“approved”** without “conditional/partly”.
- Any **“first / only / largest / unprecedented”** claim about the simulator or the constellation.
- **“Sunlight is free”**, **“no fuel”**, **“infinite energy”** — ignores launch, mass and radiator costs; not modeled.

### 7.4 Tone

Do not use: “excited to announce”, “thrilled”, “game-changer”, “revolutionary”, “disrupt”, “unlock”, “supercharge”, “the future of compute”, “AI-powered”, “leverage”, “delve”, “in today's world”, “it's not just X, it's Y”, “obviously”, “no one is talking about this”, “the numbers speak for themselves”. No “Musk is wrong / SpaceX missed this”; no “gotcha”; no “actually”. No hashtag walls; no @-tag pile-ons. No “we're the first”. No swipes at competing projects (Google Suncatcher, Starcloud, Aetherflux) or at the FCC.

---

## 8. Sources, verification, and open items

Verification state: fact-scout 31 Dec 2026 ~23:20 ET; orbit-auditor canonical run ~23:25 ET; lead sign-off 23:26 ET. Re-check before posting. Where a source was read only as a search excerpt, that is noted.

| Ref | Source | Supports | Notes |
|---|---|---|---|
| **[M1]** | Musk, X, 30 Dec 2026, 14:14:26 UTC — https://x.com/elonmusk/status/2138277535976931511 | exact quote, date, “probably / ~300 / maybe 400” | Reply to @XFreeze (https://x.com/XFreeze/status/2138274187517313440). Exact text: “@XFreeze We will probably move that up to ~300kW of solar per satellite, maybe 400kW, for reasons that will become obvious in a few weeks.” Verified via X URL + FxTwitter metadata. |
| **[F1]** | FCC DA 26-1384 (released 28 Dec 2026) — https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf | current order; six shells; 1M cap; milestones; conditional status | Current instrument; replaces/reissues DA 26-1273 (25 Nov 2026): https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf. Use DA 26-1384 in source notes. |
| **[F2]** | SpaceX letter to FCC, 16 Sep 2026 — https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/a81df57a93db4f10ac9c39bfa8373c08 | “multiple dawn-dusk or dusk-dawn local time of the ascending node (LTAN) orbits”; envelope limits | Exact local times are NOT published. Also: mass <4,000 kg; array area <1,500 m²; radiator <200 m²; bus <21 m². |
| **[S1]** | SpaceX, Starmind page — https://www.spacex.com/spacexsi/starmind | 210 kW solar array; 250 W/m²; 175 kW average / 250 kW peak compute; 160 m² radiator; 75 m span; 30 m height; 75 kW/ton | Page renders; content in JS bundle. Verified by fact-scout. |
| **[P1]** | Pallotta, “One million satellites in the night sky…” arXiv:2612.18584 (11 Dec 2026) — https://arxiv.org/abs/2612.18584 | per-shell allocation (83,414 / 83,414 / 206,411 / 206,411 / 210,175 / 210,175); Shell 4 97.2° vs SSO ~98.2–98.4°; SSO LTAN scenarios 06:00/18:00 ±10° | Preprint, not peer reviewed. Per-shell maxima from SpaceX's May 29 letter are transcribed in Table 1; fact-scout did not locate the May 29 letter directly, so label the allocation as “per arXiv's transcription of the SpaceX letter”. |
| **[A1]** | Ars Technica, “The FCC has authorized SpaceX to deploy 1 million satellites” — https://arstechnica.com/space/2026/11/the-fcc-has-authorized-spacex-to-deploy-1-million-satellites/ | grant “does not establish that orbital data centers are technically or economically viable” | Search excerpt; don't over-quote. |
| **[MD]** | `apps/globe/src/data/model.json`; `starmind-model.js`; `dispatch.js`; `build-model.mjs` | implementation + page copy; model.json regenerated 23:27 ET to the audit values | The 23:17 ET run is superseded. Verify the regenerated values match §1.2. |
| **[OA]** | `research/orbit-audit/outputs/results.json` + CSVs; `orbit_audit.py`; full report `research/orbit-audit/REPORT.md` | **canonical** SIMULATED numbers | 10-min 2027 grid, cylindrical shadow; fleet 82.02% mean / 79.80% min (21 Dec); firm 139.65 / 199.50 / 265.99 (400 uncapped); 80% DoD battery 397–496 kt, 3,969–4,961 payloads; 400 capped = 199.50. |
| **[OLD]** | `docs/RESEARCH.md` (Nov 27) | background context only | Old 16-satellite POC results are superseded; do not quote. |

**Open items before posting (must-close):**
1. **URL live:** confirm `https://penumbra-web.vercel.app` is the deployed briefing (not the old page or a different path); check on mobile. Recount if length changes.
2. **Page must match the canonical audit.** Lead confirmed at 23:26 ET and model.json was regenerated 23:27 ET to: 82.0 / 79.8 (21 Dec); 64.6–69.0 and 94.9–98.1; 139.6 / 199.5 / 266.0 uncapped; 24.5 headroom; 35.4 shortfall; 397–496 kt at 80% DoD; 3,969–4,961 payloads; 400 capped = 199.5. Verify the live page renders these before posting. Do not revert to earlier provisional values.
3. **Check `model.json` freshness:** regenerated after final code to the audit values; page renders those numbers; verify 400 kW shows the 250 kW-ceiling qualification.
4. **Author fields:** X handle, LinkedIn author (Derek), signature email, X screenshot.
5. **Thread vs single:** main A alone is enough; thread only if someone can stay for replies. If thread, the opener is the 278-char `1/5` variant.
6. **Musk reply link:** use Reply A from the same account; reply directly to the post, once. Do not @ if the reply already attaches.
7. **No send:** SpaceX email notes remain drafts; no email sent; no attachments; no relationship implied.
8. **Image rights:** own screenshot only; no SpaceX render; do not fake UI; alt text on.
9. **Timing:** if after 23:45 ET, slip LinkedIn/HN to Jan 1 08:00–10:00 ET; X may still go tonight.
10. **Double-check labels:** every model number in public copy carries SIMULATED (or "our model" + page badge); sourced numbers are attributed; the 175 GW/100 t/200–250 Wh/kg/80% DoD assumptions are called assumptions somewhere visible.

**Fact-check table for the copy** (every numeric claim in the chosen posts):

| Claim | Where | Status |
|---|---|---|
| “300 kW … maybe 400 kW” | hero / all copy | [S] Musk [M1]; stated intention, not a spec |
| 210 kW array; 175 kW avg compute | narrative, thread, LinkedIn | [S] [S1] |
| 1M sats; six shells; altitudes/inclinations | copy, thread | [S] [F1] |
| 64.6–69.0%; 94.9–98.1%; 82.0%; 79.8%; 21 Dec 2027 | narrative, thread, LinkedIn | [SIM] audit results.json |
| 139.6 / 199.5 / 266.0 GW; 143.5 / 205.1 / 273.4 GW | main, thread, reply, LinkedIn | [SIM] audit results.json |
| 24.5 / 35.4 / 59.8 / 66.5 / 16.0 GW | §1.2; reply; thread 3/5; arithmetic note below | [SIM] arithmetic from audit results.json |
| 266.0 GW only if compute scales; 199.5 GW with 250 kW compute ceiling | narrative, thread caveat, LinkedIn, §1.2 | [SIM] audit power row (capped 400 = 199.5) |
| 175 GW | main, reply, thread, LinkedIn | [A] 1M × 175 kW average compute; a scenario, not a forecast |
| 397–496 kt; 3,969–4,961 payloads; 200–250 Wh/kg; 80% DoD; 79.4/99.2 GWh | thread 4/5, reply C, LinkedIn | [SIM] + [A]; pack only, own worst eclipse, 100 t assumed |
| 98.2° modeled / 97.2° listed; 06:00/18:00 ±10° LTAN | thread, method reply, source notes | [A]/[S] per [F1]/[P1]; not public LTANs |
| 2033 / 2035 / 2038 / 2040 milestones | source notes only | [S] [F1] |

---

## 9. Pre-publish checklist

- [ ] Deployed URL live; mobile + desktop; no placeholder/lorem text; no console errors; SIMULATED badge visible above the fold; method/sources reachable.
- [ ] Page numbers equal §1.2 (or the audit corrections are folded in and re-counted).
- [ ] Chosen X main passes count (≤280 raw) with the real URL; reply passes; LinkedIn ≤1,300; thread posts each ≤280.
- [ ] No accidental @s or hashtag walls; no old POC numbers; no unsupported claim; no “SpaceX has no scheduler”.
- [ ] Image is own screenshot, 16:9, alt text applied; not a fake UI state.
- [ ] First comment / sources reply ready; pinned plan clear; reply to Musk ready (one reply).
- [ ] Someone covers replies for the first 2 hours; corrections protocol agreed.
- [ ] SpaceX note not sent; no mass email; no DM to Musk.
- [ ] Metrics log started; follow-up time set for Jan 1 08:30 ET.

---

### Appendix: count verification

Counts in this file were produced with Python `len()` against the exact URL above (31 chars); “X-weighted” replaces the URL with 23 chars. All X posts are ≤280 raw (the tightest is main B at 279). **If `{{LAUNCH_URL}}` changes, recount before posting.** The LinkedIn draft is 1,298 chars including two hashtags (1,269 without; 2 chars of headroom). No X post uses more than 1 link; no post uses more than 2 hashtags.

*End of draft. Nothing posted, nothing sent.*
