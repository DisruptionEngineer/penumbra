# Penumbra launch factbook

**Research cut-off:** 2026-12-31, ~23:35 ET (2027-01-01 04:35 UTC).  
**Scope:** facts relevant to Penumbra's public launch and a possible reply to Elon Musk. No posting, no app-code changes.  
**Labels:** **[P]** primary (company, FCC, author's paper, or direct API metadata for the X post); **[S]** secondary/independent reporting or analyst work; **[I]** my inference or arithmetic. "Unverified" means I could not confirm it against a primary source.

> Bottom line: the current FCC instrument is **DA 26-1384 (Dec. 28, 2026)**, a reissued version of **DA 26-1273 (Nov. 25, 2026)**. The six nominal shells, the 1,000,000-satellite cap and the four milestone dates did **not** change. The outer licensed envelope rose from 500–1,002 km to 500–2,000 km, and a missed milestone now causes partial termination rather than the whole licence becoming null and void. Musk's "~300kW … maybe 400kW" is a hedged reply, not a filed design change. The current SpaceX page still says **210 kW solar array / 175 kW average and 250 kW peak compute**.

---

## Top verified facts

1. **Musk's post is real, and the permanent x.com URL is `https://x.com/elonmusk/status/2138277535976931511`.** Exact text: *"@XFreeze We will probably move that up to ~300kW of solar per satellite, maybe 400kW, for reasons that will become obvious in a few weeks"* — no terminal period. FxTwitter's API gives **Wed Dec 30 2026 14:14:26 UTC = 9:14:26 AM EST**. It is a reply to `@XFreeze` at `https://x.com/XFreeze/status/2138274187517313440` (14:01:08 UTC / 9:01:08 AM EST).
2. **`@XFreeze` conflated compute with solar.** Its post says "175 GIGAWATTS of solar power for computing" and "175 kW average power for computing". The current SpaceX page says **210 kW solar array**, **175 kW average compute**, **250 kW peak compute**. Its 1,533 TWh/year is arithmetically 175 GW × 8,760 h, but that is a hypothetical average-compute load, not a solar-generation figure. The "3.7× all data centres in 2024" comparison is not sourced in the post.
3. **Current AI1 page specs (SpaceX, accessed Dec. 31):** 75 m wingspan; 30 m deployed height; 210 kW solar array; 250 W/m² solar power density (⇒ ~840 m² array, my arithmetic); compute payload **up to 250 kW peak / 175 kW average**; **75 kW/ton vehicle efficiency**; **160 m²** deployable liquid radiator. No single AI1 mass is published.
4. **SpaceX's Sept. 16 FCC letter gives an outer envelope of <4,000 kg, <1,500 m² total solar array, <200 m² radiator, <21 m² bus per satellite.** This is a filed representation, not a mass cap written into the FCC order. At 250 W/m², 300 kW solar needs ~1,200 m², inside the solar-area envelope; 400 kW at 250 W/m² needs ~1,600 m², outside it unless cell output rises to ~267 W/m² or more. At 300 kW solar, the published 75 kW/ton figure implies 4.0 t if applied directly (right at the 4 t envelope); analysts who first assume a ~3.5 t AI1 get ~5 t by scaling, which would require 90–100 kW/ton to fit under 4 t.
5. **Kyber Galaxy is 72 Rubin GPUs + 36 Vera CPUs; NVIDIA claims up to 3.6 exaflops of NVFP4 inference per satellite and 900× an H100.** The 3.6 EF is the *sparse* NVFP4 inference specification on NVIDIA's own NVL72 specs page. The 900× comparison is not like-for-like: NVIDIA's H100 has no FP4 hardware, and RCRTech calculates the divisor as the H100's FP8-with-sparsity rating (~4 PFLOPS). NVIDIA/Reuters put the system at ~0.5 t; TechCrunch reports system power of ~220 kW (secondary).
6. **Current FCC order: DA 26-1384, released Dec. 28, 2026 (reissue of DA 26-1273, Nov. 25).** Six nominal shells are unchanged: **550–568 km / 26–32°; 565–585 km / 97.7°; 686–718 km / 30°; 707–744 km / 97.2°; 946–978 km / 30°; 967–1,002 km / 99.4°**. The cap remains **1,000,000**.
7. **Per-shell max/plane counts come from SpaceX's May 29, 2026 FCC letter, Table 1.** Maxima add to **1,198,120**, though the letter's TOTAL row and the FCC cap are 1,000,000. See full table below. This is a real arithmetic inconsistency in the primary document, repeated by Pallotta (arXiv:2612.18584).
8. **Deadlines unchanged:** 1 operating satellite by **Nov. 25, 2033**; 10% (100,000) by **Nov. 25, 2035**; 50% (500,000) by **Nov. 25, 2038**; all 1,000,000 by **Nov. 25, 2040**. A missed milestone now means **partial termination** (Part 100 § 100.146(b)(3)), not automatic nullity. Non-re-entry disposal still needs a modification; a waiver of the re-entry rule is deferred.
9. **The supply chain is not yet flight-proven.** No Starmind satellite has launched; NVIDIA says Kyber Galaxy is targeted for 2027; SpaceX's own Gigasat Factory page says thousands of AI satellites starting "as soon as late 2027." TIKR notes no recovered Starship had reflown as of Dec. 31, 2026.
10. **"Sun-aware scheduling" is prior art, not a new idea.** PHOENIX (arXiv, July 2024) did sunlight-aware task offloading for space edge computing; Helios (IEEE ICC 2026) models solar generation, eclipse cycles and battery state for LEO compute-cloud orchestration; ORBIT (arXiv, Dec. 8, 2026) is battery-aware, eclipse-aware inference scheduling. Penumbra must differentiate on execution/transparency (public TLEs, explicit simulation, reproducible policy comparisons), not on the concept. There is also an unrelated public project already named **Penumbra** (`Anh-08/penumbra`, satellite mission ops, Nov. 2026).
11. **@The_Flyin_Finn has no existing Elon relationship to leverage.** FxTwitter's profile endpoint returns `name: Derek Mattson`, joined Feb. 17, 2011, **0 followers, 0 following, 0 statuses, 0 likes**, default avatar, empty bio; its `/following` endpoint is empty. No follow of @elonmusk and no engagement history were found as of this cut-off.

---

## 1. The Dec. 30 post and the post Musk answered

### The post

- **URL:** https://x.com/elonmusk/status/2138277535976931511
- **Author:** Elon Musk (@elonmusk; user ID 44196397)
- **Created:** `Wed Dec 30 14:14:26 +0000 2026` = **9:14:26 AM EST**
- **Text (exact, including the reply mention):**

  > @XFreeze We will probably move that up to ~300kW of solar per satellite, maybe 400kW, for reasons that will become obvious in a few weeks

- **Thread position:** reply to @XFreeze's post `2138274187517313440`. This means a direct reply from another account is nested two levels below the original post, not a reply to a top-level Musk post. [Inference for reach, not a fact about X ranking.]
- **Verification trail:** status ID and exact text from FxTwitter's status API (`https://api.fxtwitter.com/status/2138277535976931511`, read 2026-12-31); date/time also reported by TIKR, TeslaNorth and AInvest. The raw x.com page is login-walled, so the permanent URL is the canonical link but cannot be read logged out.
- **Language:** "probably" and "maybe"; no specific design, mass, power, schedule, or engineering detail. Do not present 300 or 400 kW as a new official specification. The current SpaceX page (read Dec. 31) still shows 210 kW solar.

### The post he replied to

- **URL:** https://x.com/XFreeze/status/2138274187517313440
- **Created:** `Wed Dec 30 14:01:08 +0000 2026` (9:01:08 AM EST)
- It opens: "SpaceX's Starmind network can harness 175 GIGAWATTS of solar power for computing in space". It lists "175 kW average power for computing", "Up to 250 kW peak power", "75-meter wingspan", "High-speed laser connectivity through Starlink", then scales to "1 million satellites → 175 GW" and "1,533 TWh of electricity annually for computing alone", saying that is "roughly 3.7 TIMES the electricity consumed by ALL the data centers on Earth combined in 2024."
- **Correction:** 175 kW is average *compute payload* power, not solar. At 210 kW solar per satellite the array fleet would be 210 GW, and at 250 kW peak compute the peak compute fleet would be 250 GW. The 1,533 TWh arithmetic is internally consistent for 175 GW run continuously, but it assumes 100% duty at average power and is not measured demand or generation. The 3.7× comparison has no cited denominator in the post.

---

## 2. Current Starmind / AI1 specifications (as of 2026-12-31)

### SpaceX's own public page

Source: SpaceX's Starmind page, https://www.spacex.com/spacexsi/starmind (accessed 2026-12-31; data is embedded in the page's JS bundle; `/spacexai/starmind` redirects here). SpaceX does not show a publication date on the page.

| Attribute | Value | Notes |
|---|---|---|
| Deployed height | 30 m / 98 ft | [P] |
| Wingspan | 75 m / 246 ft | [P] |
| Solar array | **210 kW** | [P] |
| Solar power density | **250 W/m²** | [P]; implies 210,000/250 = **840 m²** [I] |
| Compute payload | **up to 250 kW peak / 175 kW average** | [P] |
| Vehicle efficiency | **75 kW/ton** | [P]; not further defined (no stated denominator: peak, average, or array) |
| Deployable liquid radiator | **160 m²** | [P]; active fluid cooling, redundant pumping loops, micrometeoroid shielding |
| Orbit claim | sun-synchronous; "continuous solar power with no weather or atmospheric loss" | [P] marketing claim; not true of every authorized shell — see §4 |
| Manufacturing | Gigasat Factory, Bastrop; "thousands of AI satellites starting as soon as late 2027" | [P] |
| AI1 mass | **not published** | See estimate discussion below |

**No official single AI1 mass.** The only company/FCC figure is an outer envelope, from SpaceX's Sept. 16, 2026 response to FCC questions (pp. 8–9):

> Total Solar Array Area: < 1500 m2  
> Radiator Area: < 200 m2  
> Satellite Bus Area: < 21 m2  
> Satellite mass: < 4000 kg

This is a **SpaceX filing representation to the FCC**, not a condition in DA 26-1384. It gives an upper bound, not AI1's actual mass. For scale, the page's 75 kW/ton gives 2.33 t if applied to 175 kW average compute, or 3.33 t if applied to 250 kW peak compute; the definition is omitted, so treat those as arithmetic, not a published mass. AInvest and TIKR refer to analysts' ~3.5 t loaded-satellite estimate. AInvest then scales 3.5 t by 300/210 = 1.43 to ~5 t — that is an analyst estimate, and it assumes mass scales with solar power.

### Earlier AI1 numbers (context, not current)

- **June 9–10, 2026:** 70 m wingspan, 20 m height, 150 kW peak / 120 kW average compute, 110 m² liquid radiator, ~150 kW solar array. Source: Data Center Dynamics, June 9, 2026; corroborated by later coverage and the IEEE Spectrum/Zenodo discussion. (AInvest dates this earlier step to July; DCD and related coverage put it in June.)
- **October 2026:** Musk said each satellite would have "over 250 kW of solar power." TeslaNorth (Dec. 31) and other coverage track the jump to the current 75 m / 30 m / 210 kW solar / 250 kW peak / 160 m² design.
- **Current page, read Dec. 31:** 75 m, 30 m, 210 kW solar, 175 kW avg / 250 kW peak compute, 160 m² radiator. AInvest says the spec had moved to 175/250 by late November; exact revision dates beyond the current page are not documented by SpaceX.

The pattern — design numbers increasing before first flight — is well supported by secondary reporting; treat exact causes and dates of each revision as not fully documented.

### Operational reality check

- **No Starmind satellite has launched.** Repeated across RCRTech, Wikipedia and Pallotta; no launch finding to the contrary. First hardware milestone in the FCC grant is 2033, while Musk has separately targeted first launches in 2027. [S]
- SpaceX's page says "sun-synchronous orbit" and "continuous solar power," but the FCC table contains three 30° bands (half the maximum capacity) and a 97.2° band that Pallotta argues is not actually sun-synchronous. See §4.

---

## 3. NVIDIA Kyber Galaxy and compute claims

### Primary NVIDIA statements

- **Press release, Dec. 1, 2026:** "Kyber Galaxy, powered by Vera Rubin NVL72 systems, connects 72 NVIDIA Rubin GPUs and 36 NVIDIA Vera CPUs as one accelerated system with NVIDIA NVLink interconnect technology." Same compute density as the terrestrial counterpart in **one-third the size**; "100% solar powered"; liquid cooling loops and deployable radiators. "NVIDIA says it will launch into space in 2027" (the release itself says 2027, without a narrower date).
- **NVIDIA technical blog, Dec. 1, 2026:** "up to **3.6 exaflops of NVFP4 inference performance per satellite**, 900x that of an NVIDIA H100 GPU"; **one-third the mass and volume** target vs. the terrestrial Oberon-based Vera Rubin NVL72; 18 compute blades and 9 NVLink switch blades; 72 Rubin GPUs + 36 Vera CPUs + NVLink 6 switch chips + ConnectX-9 SuperNICs.
- **NVIDIA's Vera Rubin NVL72 spec page:** 72-GPU NVL72 configuration = **3,600 PFLOPS NVFP4 inference**, with footnote **"Sparse specification."** The dense NVFP4 *training* figure in the same table is 2,520 PFLOPS (footnote "Dense specification"). NVFP4 inference is therefore not the same as the H100's FP8 number used in the 900× comparison.
- **RCRTech's arithmetic (Dec. 8, 2026):** "3.6 exaflops divided by 900 is about 4 petaflops, the H100's FP8-with-sparsity rating, and Hopper has no FP4 hardware." Treat 900× as a precision-spanning marketing comparison, not a like-for-like measured speedup.
- **Mass:** Ian Buck, NVIDIA VP, told reporters (Reuters, Dec. 1) that Kyber Galaxy weighs **about 0.5 metric tons** and is about three times smaller in size and weight than the ground rack. NVIDIA's press release gives no absolute mass; the dev blog says one-third mass and volume is a target. (Reuters via CNBC-TV18; Constellation Research gives 1.5 t → 0.5 t.)
- **Power:** TechCrunch (Dec. 1) reports "power requirements for those chips, about **220 kW**," close to what Starmind is designed to produce. RCRTech repeats ~220 kW. This is secondary reporting, not a number on NVIDIA's press release or product page.
- **Cost (secondary):** TechCrunch estimates ~$4 million of chips per Kyber Galaxy, vs. ~$7.8 million for a terrestrial NVL72 including memory and other components; one million such systems would be ~$4 trillion in chips before spacecraft and launch. This is an estimate, not an NVIDIA or SpaceX price.
- **How many units per satellite:** NVIDIA's blog frames 3.6 EF "per satellite"; RCRTech notes NVIDIA has not explicitly said every Starmind satellite will carry exactly one Kyber Galaxy. One-rack-per-satellite is the common assumption, not a confirmed configuration.
- **Status:** no flight hardware has demonstrated the thermal, radiation or service-life claims. RCRTech: "Independent verification remains limited, and no public flight hardware has demonstrated the complete system's thermal behavior, radiation tolerance or service life."

---

## 4. FCC authorization: current order, changed terms, six shells

### Which order is current, and what DA 26-1384 changed

- **Original order:** DA 26-1273, adopted/released **Nov. 25, 2026**: https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf
- **Current/reissued order:** DA 26-1384, adopted/released **Dec. 28, 2026**: https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf. The FCC's document listing for DA-26-1384 includes an entry labelled "Erratum"; Space Law Journal's line-by-line review (Dec. 31) says it reissues the Starmind licence and reads as a complete replacement grant with new adoption/release dates. The order itself does not mention DA 26-1273 or the Dec. 21 letter. Use **DA 26-1384** as the current citation and note "(reissued; originally DA 26-1273)".
- **Why issued:** SpaceX's Dec. 21, 2026 letter asked for clarification on three issues: satellites above 600 km that will re-enter, the 500–2,000 km altitude envelope, and milestone penalties. URL: https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/1dafc2293b91d3100c6492ac24e45a79
- **What changed in DA 26-1384:**
  1. Cover-page orbital range: "altitudes from 500 to **2,000 km**" (was 500 to 1,002 km). The six nominal bands stay at 550–1,002 km. Deploying outside those nominal parameters requires a **supplement** with updated altitudes/inclinations and any necessary modified ITU filings.
  2. Condition 4's modification requirement now applies to satellites that "will **not** be disposed via atmospheric re-entry"; satellites planned for atmospheric re-entry no longer need the extra debris modification merely for being above 600 km. Non-re-entry disposal (Earth disposal orbit/heliocentric) still needs a modification, and the waiver remains **deferred**.
  3. Missed milestones now cause **partial termination** under Part 100 §100.146(b)(3), not the whole authorization becoming "null and void".
- **What did not change:** the **1,000,000** cap, the six nominal shell bands and inclinations, and the four milestone dates. The six-row table below is unchanged.
- **Legal caveat:** DarkSky International, PEER and Environment America filed an application for review on Dec. 23, 2026 against the November order; the reissue may require them to supplement/refile. That is ongoing litigation, not a final merits ruling. [S: Space Law Journal]

### Six nominal shell bands and per-group maxima

FCC DA 26-1384, cover-grant page 2 (same bands in DA 26-1273). The per-group plane/maxima data are from **SpaceX's May 29, 2026 FCC letter, Table 1, p. 3** (`https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/52755717cf894b1068ecb8a42f851ce9`), reproduced in Pallotta's arXiv:2612.18584 Table 1.

| Group | Altitude (km) | Inclination | Sub-shells | Planes / sub-shell | Sats / plane | Max satellites |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 550–568 | 26–32° | 10 | 30 | 333 | **99,900** |
| 2 | 565–585 | 97.7° | 10 | 2 | 4,999 | **99,980** |
| 3 | 686–718 | 30° | 25 | 30 | 333 | **249,750** |
| 4 | 707–744 | 97.2° | 22 | 2 | 5,565 | **244,860** |
| 5 | 946–978 | 30° | 25 | 30 | 333 | **249,750** |
| 6 | 967–1,002 | 99.4° | 22 | 2 | 5,770 | **253,880** |
| **Letter TOTAL** | | | | | | **1,000,000** |
| **Sum of maxima** | | | | | | **1,198,120** |

**The arithmetic inconsistency is real:** the six per-group maxima sum to 1,198,120, but the letter's TOTAL row says 1,000,000, and the FCC's authorised cap is 1,000,000. Pallotta notes the same and uses proportional allocation by maxima for the simulation. Do not say the FCC authorized 1,198,120 satellites; do say the filed per-shell maxima sum above the cap.

**Other nuances:**

- The six rows are *nominal bands*, not six 50 km shells. The May 29 letter calls out 10, 10, 25, 22, 25 and 22 sub-shells respectively (114 total); the FCC cover page says each shell spans 50 km and describes six nominal altitude/inclination sets.
- **Half the capacity is not sun-synchronous.** Groups 1, 3 and 5 are at ~30° inclination; their maxima add to 599,400, ~50% of the 1,198,120 maxima (Pallotta models the near-30° half as 500,000 of the 1,000,000 cap). The FCC grant calls out 30° and sun-synchronous inclinations, not "sun-synchronous only." Any claim that Starmind is uniformly in continuous sunlight is false as a description of the authorization.
- **Group 4's 97.2° is not sun-synchronous with altitude.** Pallotta argues the correct SSO inclination at 707–744 km is ~98.3°; 97.2° precesses ~313°/year, so local time drifts about **3.1 h/year** (his model). Treat this as a preprint analysis, not an FCC finding.
- **No exact LTAN values are published.** SpaceX's Sept. 16 letter: "Starmind shells will use multiple dawn-dusk or dusk-dawn local time of the ascending node (LTAN) orbits depending on consumer demand and needs for sustainable operations and SpaceX therefore requests flexibility to adjust the number of satellites and the number of planes." Neither the order nor the letter gives 06:00/18:00 LTAN; those are assumptions in Pallotta's model. Any Penumbra eclipse model based on fixed LTAN must label it an assumption.
- **FCC timeline:** 1 satellite + operation by Nov. 25, 2033; 10% (100,000) by Nov. 25, 2035; 50% (500,000) by Nov. 25, 2038; 1,000,000 by Nov. 25, 2040. Licence term is 15 years from first operation. A missed milestone after the reissue triggers partial termination, per the order's footnote 14. The 30-day decline window runs from the Dec. 28 reissue (≈ Jan. 27, 2027; arithmetic, not an FCC statement).
- **What the FCC order does not do:** it authorises backup/emergency Ka-band TT&C and states the orbital envelope; it does not certify that 300 kW solar, a 4 t mass, 3.6 EF compute, or the economics are achievable. The Nov. 25 order predates the Dec. 30 post and contains no power/mass specs.

---

## 5. Independent skepticism and analysis

These are secondary/independent analyses, not verified hardware results. Attribute numbers and viewpoints; do not present them as measurements.

### AP, Nov. 25–26, 2026

- Headline: "FCC says SpaceX can deploy 1 million satellites for data centers in space. Scientists are skeptical."
- Adam Becker, astrophysicist/author, called the prospect **"a fantasy"** and said **"It's not going to happen."** He cited "basic physical limits" to radiating heat in vacuum and warned of possible cascading space-junk collisions. AP also reports scientists' concerns about launch/re-entry atmospheric pollution and night-sky impacts.
- Link: AP original (may block automated fetches) https://apnews.com/article/spacex-data-center-elon-musk-b9897fe06f851ffaf92fd304ae69075c ; accessible syndication: https://www.tpr.org/2026-11-26/fcc-says-spacex-can-deploy-1-million-satellites-for-data-centers-in-space-scientists-are-skeptical

### Ars Technica, Nov. 25, 2026

- "This announcement clears a major hurdle to deploying data centers in space, although it **does not establish that orbital data centers are technically or economically viable**."
- Notes SpaceX has a 14-year regulatory runway and that environmental and re-entry-pollution concerns were largely treated as outside the FCC's scope.
- Link: https://arstechnica.com/space/2026/11/the-fcc-has-authorized-spacex-to-deploy-1-million-satellites/

### RCRTech, Dec. 8, 2026 — closest current technical reality-check

- "Nvidia says it delivers the same compute density ... in one-third the size"; "Nvidia rates the system at up to 3.6 exaflops of NVFP4 inference performance per satellite. It also says that performance is 900 times what a single H100 GPU can deliver. **The comparison spans precisions, though.** 3.6 exaflops divided by 900 is about 4 petaflops, the H100's FP8-with-sparsity rating, and Hopper has no FP4 hardware."
- "Kyber Galaxy itself draws about **220 kW**, close to what that array produces, which makes the radiator argument concrete." It notes 72 Rubin GPUs / 36 Vera CPUs, ~0.5 t, 160 m² radiator for 250 kW peak / 175 kW average from a 210 kW array; says the public design has not demonstrated thermal behavior, radiation tolerance or service life.
- Closing question: "The real open question is whether Nvidia and SpaceX can **reject the heat, survive the radiation, maintain the hardware and deliver compute cheaply enough** to beat additional capacity on Earth, all without imposing unacceptable orbital and environmental costs."
- Link: https://rcrtech.com/semiconductor-news/nvidia-kyber-galaxy-space-qualified-ai/

### AInvest, Dec. 31, 2026 — mass and cost arithmetic (analyst estimates, not company disclosures)

- "**The ceiling is kilowatts per ton**." It treats 300 kW as solar, not compute, and says 300 kW solar at the current 175/210 compute-to-array ratio implies ~250 kW average compute (1.43× the current 175 kW). It disputes the TIKR/other "583,000 satellites for 175 GW" figure: at 250 kW average compute, 175 GW takes ~700,000 satellites. [I: this correction is arithmetic.]
- "At 70 to 75 kilowatts per ton, a 300-kilowatt-solar satellite is mostly a heavier one. Scale the AI1 by 1.43 and its mass follows, from about 3.5 tonnes to roughly 5." It says that exceeds the Sept. 16 <4,000 kg envelope; to put 300 kW solar inside 4 t needs **90–100 kW/ton**.
- 300 kW at SpaceX's 250 W/m² needs ~1,200 m² of solar (inside <1,500 m²); at an assumed 350 W/m² it would need ~860 m². Solar is not the binding area constraint at 300 kW; at 400 kW at 250 W/m² it would be ~1,600 m².
- Radiator: "An outside calculation puts 175 kilowatts through a 200-square-metre radiator at about 31 to 42 degrees Celsius; 250 kilowatts through the same panel needs closer to 60. The loop is designed to run far hotter, so **the box fits, but not by much**." The 160 m² current panel is smaller than that 200 m² ceiling.
- Cost stack: cites Dolphin Research (2026) ~**$133 billion per GW** of orbital compute: $53B launch (40%), $48B satellite platform (36%), $32B chips/servers (24%); solar ~$6.5B (5%) and thermal ~$6B. This is a third-party model, not a SpaceX disclosure.
- Its own mass chain is an estimate: it starts from "analysts ... ~3.5 tonnes," not a published SpaceX mass, and assumes mass follows solar scaling. Treat the ~5 t number as a challenge/estimate, not established fact.
- Link: https://www.ainvest.com/news/spacexs-bigger-starmind-satellite-does-not-add-a-watt-per-launch-2612/

### TIKR, Dec. 31, 2026

- "SpaceX lists about 75kW per ton, so a bigger satellite is mostly a heavier one, and **Starship carries more compute per flight only if that ratio rises**."
- "Heavier satellites pencil out only once Starship flies often, and **no recovered Starship has flown again yet**." "Orbital compute has no revenue yet."
- It says 300 kW solar is ~1.4× the 210 kW array. Its claim that 300 kW is also "1.7x the compute figure Musk was answering" compares 300 kW *solar* to 175 kW *average compute* and should not be repeated as a like-for-like ratio: the current 300 kW solar/210 kW solar × 175 kW average compute = ~250 kW average compute, i.e. ~1.43× (inference). TIKR's "583,000 satellites" also treats 300 kW as compute — inconsistent with its own 300 kW solar framing.
- Link: https://www.tikr.com/blog/musk-wants-300kw-of-solar-per-satellite-for-starmind-1-4x-the-first-design-spacexs-orbital-ai-just-got-bigger

### Zenodo technical note (Kumar, Feb. 8, 2026) — older 100 kW / ~1 t design point

- First-principles note for a **100 kW peak compute, ~1,000 kg** satellite: "a hard feasibility boundary near ~1,000 kg total spacecraft mass, with **heat rejection - not compute silicon - emerging as the dominant constraint**."
- "Continuous 100 kW operation per satellite is infeasible at this mass without nuclear power or substantially larger spacecraft." A 70–80% sunlight duty cycle yields ~70–80 kW average compute; constellation-level scheduling/checkpointing is needed for continuity.
- This predates the current 175/250 kW, 210 kW-solar AI1. Do not apply its 1 t boundary directly to today's design; use it as a thermal-priority prior. It is a self-published preprint, not peer-reviewed.
- Link: https://zenodo.org/records/18521845 (DOI 10.5281/zenodo.18521845)

### Zenodo AI1 design-point note (Lee-Odinson, June 12, 2026) — older AI1 (150/120 kW, 110 m²)

- For the June design, double-sided 110 m² panel gives equilibrium ~**337 K** at 120 kW sustained, ~**353 K** at continuous 150 kW peak; a stress case (emissivity 0.91→0.80, sink 220→260 K) removes ~40 kW of fixed-temperature capacity. It "does not rule out the reported design point"; allowable temperatures, coolant phase/pressure, internal gradients and full power budget remain unreported.
- Also a preliminary, non-peer-reviewed preprint; assumptions and design point are now superseded by the current 160 m² / 175–250 kW design.
- Link: https://zenodo.org/records/20670772

### NIR-Labs/orbital-thermal (GitHub, Dec. 8, 2026) — current-panel model, unreviewed

- Public thermal-budget code for a Starmind satellite with the claimed **160 m² panel**, assuming one 72-GPU Kyber Galaxy rack, 2,300 W per Rubin GPU, 61.4 kW non-GPU overhead, 95 °C chip limit, both sides radiating. Headline: "**No case runs [the Rubin GPU] at full power within 95 °C: the best case reaches 87% of it, nominal about half.**" Nominal max ~1,132 W/GPU at 95 °C vs. 2,300 W GPU estimate.
- This is valuable concrete skepticism, but it is an unaffiliated GitHub model, not peer-reviewed, and it assumes one rack per satellite and uses many estimated inputs (all marked in its `inputs.toml`). Present it as "an independent model to check," not as proof.
- Link: https://github.com/NIR-Labs/orbital-thermal

### IEEE Spectrum, June 11, 2026 — thermal physics and TCO

- "Space is cold, but it also has no atmosphere... The only option is radiation." Its rough TCO model (H100 rack, Starship at an optimistic $44/kg, $0.20/kWh) finds "the cost to launch and run a GPU in space for a year is at least an order of magnitude higher than the same feat in a terrestrial data center." It also notes radiator area rises ~40% over a 5-year life as emissivity degrades.
- Dated before the current AI1 and Starmind order; use as general thermal/economics context.
- Link: https://spectrum.ieee.org/orbital-data-centers-heat

---

## 6. Prior work on orbital-compute / sun-aware scheduling (credit and differentiate)

Penumbra's concept is adjacent to a growing field. The safest positioning is a **transparent, public-data policy-testing POC**, not a novel scheduling concept. Specific prior work:

| Work | Date / venue | What it already does | Implication for Penumbra |
|---|---|---|---|
| **PHOENIX** — "In-Orbit Processing or Not? Sunlight-Aware Task Scheduling for Energy-Efficient Space Edge Computing Networks" (Weisen Liu et al.) | arXiv:2407.07337, July 10, 2024 | Explicitly exploits "sunlight-sufficient" edge satellites; formulates a battery-energy optimization problem; reports up to 54.8% lower battery energy and 2.9× battery lifetime. | The "compute follows the sun" idea is directly published prior art. Cite PHOENIX and do not claim invention. |
| **Helios** — "Context-, Energy-, and Periodicity-Aware Orchestration for LEO Compute Clouds" (Charles Cao) | IEEE ICC 2026, May 24–28; DOI 10.1109/ICC59461.2026.11587947 | Orchestration for LEO compute clouds, with a DSL for handover decisions and a "physics-based energy model that tracks solar power generation, eclipse cycles, and battery state"; warm caching uses orbital periodicity. | Very close to Penumbra's intended power-aware scheduling. Penumbra must show a narrower, reproducible public-data demonstration, not a conceptual first. |
| **ORBIT** — "Online Robust Battery-Aware Scheduling for Collaborative VLM Inference over Solar-Powered LEO Satellite Networks" (Junfei Zhan, Hanlin Cai, Tengjiao He, Ozgur B. Akan) | arXiv:2612.13674, Dec. 8, 2026 | Online Lyapunov scheduling for split inference; accounts for eclipse, instantaneous power caps, time-varying ISL; evaluates on real Starlink ephemeris traces; four-satellite mainline, 2.0% downtime / 5% SLA. | More recent and more technically advanced than a toy POC. Do not attack siblings; differentiate by openness/reproducibility or a testable policy matrix. |
| **Survey** — "Orbital AI over Space Computing: Opportunities, Challenges, and Sustainable Architectures" (Long Chen et al.) | arXiv:2612.25218, Oct. 17, 2026 | Frames orbit-aware workload migration, energy fluidity and federation; treats eclipse/battery/radiation as first-class scheduling inputs. | Useful related-work citation; not itself an implemented scheduler. |
| **"Satellite Battery Lifetime Extension via Scheduling of Onboard Computing and Energy Harvesting"** (Razmi et al.) | IEEE Access vol. 14, Jan. 20, 2026, pp. 13025–13040 | Schedules computation against sunlight/eclipse to reduce battery degradation. | Another direct prior-art strand: battery lifetime, not just deadline/energy. |
| Public code: **ShipItAndPray/orbital-compute**, **gokkayai/orbital-scheduler** | March 2026 / Oct. 6, 2026 | Open-source simulators with SGP4/TLEs, eclipse, battery and greedy/energy-aware schedulers; ShipItAndPray implements PHOENIX-inspired scheduling. | A public "policy-testing on real orbits" demo is not novel by itself; Penumbra must be explicit about what is different (e.g., simple, auditable policy comparison with public CelesTrak inputs and labelled simulated results). |
| Public name collision: **Anh-08/penumbra** | Created Nov. 7–8, 2026 | UB Hacking 2026 project: "verified AI mission ops for a 24-satellite LEO fleet"; uses the name Penumbra; uplink scheduling/FMEA, not compute workload scheduling. | Consider a name qualifier/search check. Do not claim the name is unused in this space; unrelated but discoverable. |

---

## 7. Recent Musk posts (Dec. 29–31) and @The_Flyin_Finn

### Dec. 29–31 Musk posts worth knowing

Only two clearly Starmind/orbital-compute posts by Musk surfaced in this window; coverage is otherwise dominated by Grok 5.

1. **Dec. 29, 2026 05:33:30 UTC (12:33 AM EST)** — reply to @YahooFinance; 16.9k likes / ~774k views at capture. URL: https://x.com/elonmusk/status/2137784052581339511

   > @YahooFinance As far as I know, we're paying the same price as everyone else. Nvidia is rigorous about consistent pricing.  
   > We are developing the Starmind version of the VR with Nvidia, but that's public knowledge.

   This followed NYT/Yahoo reports about a possible ~$250B 2027 NVIDIA purchase and special treatment; it is a denial and a confirmation that the Starmind Vera Rubin version exists. It is a plausible **cost/mass** reply target, though it is about NVIDIA purchasing, not satellite power.

2. **Dec. 30, 2026 14:14:26 UTC** — the "~300kW / maybe 400kW" post. URL: https://x.com/elonmusk/status/2138277535976931511. Primary target.

3. **Dec. 31, 2026 01:01:31 UTC** — Grok 5 beta: "The new Grok model is now exceeding all publicly released frontier models on some real-world Tesla/SpaceX engineering benchmarks..." URL: https://x.com/elonmusk/status/2138440381725319215. **AI-related, not orbital.** Other Dec. 31 Grok 5 posts: https://x.com/elonmusk/status/2138774005779755413 ("Grok 5 only started training on Dec 12") and https://x.com/elonmusk/status/2138741044728733747 ("Grok 5 will continue to improve rapidly almost every day..."). These are high-traffic AI threads but hijacking them with a scheduler pitch would read as off-topic. [Inference]

No other original Musk posts about Starmind/orbital compute in Dec. 29–31 were found in the available review. Do not cite Oct. 30 "Terrestrial compute will be peanuts..." as recent — that is an Oct. 30, 2026 post, not Dec. 29–31.

### @The_Flyin_Finn (our X account)

Checked via FxTwitter v2 by numeric ID (253310733) and its `/following` endpoint, 2026-12-31 ~23:25 ET:

- **Screen name:** The_Flyin_Finn; **profile name:** Derek Mattson
- **Joined:** Thu Feb 17, 2011
- **Followers:** 0; **Following:** 0; **Statuses:** 0; **Likes:** 0; **Media:** 0
- **Bio:** empty; **avatar:** default profile image; **protected:** false
- **`/following` list:** empty.
- **Conclusion:** as reported by the API at capture, **the account does not follow Elon Musk and has no posts, likes, or engagement history**. There is no prior relationship or engagement context to point to. This is a cold-start account (and looks like a dormant 2011 account, not an established launch persona). A reply from it will be surfacing for the first time.

---

## 8. Suggested reply hooks (3–5)

All are factual, but each carries an inference label where it goes beyond a citation. Keep the wording short; put the "probably" qualifier back in any reference to 300 kW.

1. **"300 kW is solar, not compute — and the mass math is the interesting part."** Current SpaceX page: 210 kW array, 175 kW average / 250 kW peak compute, 75 kW/ton. If the array scales to 300 kW at the current ratio, that implies ~250 kW average compute, not 300 kW of compute [I]. At SpaceX's own 75 kW/ton, 300 kW solar lands at 4.0 t [I], directly on the <4,000 kg envelope in SpaceX's Sept. 16 FCC letter. Reference: SpaceX Starmind page; SpaceX Sept. 16 letter.
2. **"The 4,000 kg and 1,500 m² limits were in SpaceX's own Sept. 16 FCC letter — 400 kW would need more array area than that unless cells improve."** 300 kW at the published 250 W/m² is ~1,200 m² (inside the <1,500 m² envelope); 400 kW is ~1,600 m² (outside it) [I]. Meanwhile 160 m² of radiator already has to reject 250 kW at peak [P]. A factual question: "Does the 400 kW case assume a higher-efficiency cell, or a bigger satellite than the 4 t envelope?" [I: framing].
3. **"Current peak compute (250 kW) already exceeds the 210 kW solar array — and Kyber Galaxy is reported at ~220 kW."** That is a sourceable mismatch: 250 > 210 on SpaceX's page; TechCrunch/RCRTech report ~220 kW for Kyber Galaxy. The implied need for battery buffering or a lower sustained load is an inference. Good as a technical question, not an accusation.
4. **"Half the authorized capacity isn't sun-synchronous."** The FCC's six nominal bands include three at 30° inclination (groups 1/3/5; 599,400 of 1,198,120 filed maxima; ~50%); those do not have continuous sunlight. Even Pallotta's analysis flags group 4 (97.2°) as drifting ~3.1 h/year from SSO. If Penumbra's pitch is eclipse-aware scheduling, this is the bridge from the news hook to the product. [FCC table + I; 3.1 h/year from preprint.]
5. **"The 1M satellites are a 2033–2040 licence schedule, not a 2027 fleet."** The first binding milestone is one operating satellite by Nov. 25, 2033; 100,000 by 2035; 500,000 by 2038; 1,000,000 by 2040 (DA 26-1384). Meanwhile the 300/400 kW statement is a hedged "probably/maybe." A good skeptical question: "Which milestone does the 300 kW design have to be ready for?" [P dates; I framing.]
6. *(Optional, positioning not reply)* **"Sun-aware scheduling isn't new; PHOENIX (2024), Helios (ICC 2026), and ORBIT (Dec 2026) already model sunlight/eclipses. Penumbra is a small, auditable, public-TLE POC that shows the policy trade-off."** Do not claim to invent "compute follows the sun." This can go in a launch post or a later thread, not necessarily a Musk reply.

**Do not say:**

- "300 kW solar is 300 kW of compute" (conflates units; 175 kW is compute, 210 kW is solar).
- "Musk announced a 1.4× design" as fact — that is TIKR's solar-array comparison; Musk's post is hedged and gives no design detail.
- "FCC capped satellite mass at 4 t" — that limit came from SpaceX's Sept. 16 letter, not the FCC order.
- "Starmind is fully sun-synchronous" — three of six nominal bands are at 30°.
- "Orbit is the cheapest place for compute" — not established; even NVIDIA calls it a target, and independent TCO work is skeptical.
- "AI1 has launched" or "first launch 2027 is scheduled" — no Starmind launch yet; 2027 is a company target, not an FCC deadline.

---

## 9. Conflicts / uncertain

| Issue | What is solid | What conflicts / is uncertain | How to phrase it |
|---|---|---|---|
| **FCC order number/date** | DA 26-1384 is the latest, released Dec. 28; DA 26-1273 was Nov. 25. Six nominal shells, 1M cap, dates unchanged. | The reissue does not itself say "rescinds DA 26-1273"; Space Law Journal calls it a reissue; FCC listing has an "Erratum" entry. | "DA 26-1384 (Dec. 28), reissued from DA 26-1273 (Nov. 25)." |
| **Altitude envelope** | Current cover page: 500–2,000 km; nominal bands 550–1,002 km; supplement required to operate outside nominal. | Most Nov. coverage still says 500–1,002 km. The 2,000 km ceiling is not an immediately deployable set of extra shells. | "Outer envelope 500–2,000 km; six nominal bands 550–1,002 km; supplement/ITU first." |
| **300/400 kW** | Musk's hedged reply; current page still 210 kW solar. | AInvest/TIKR treat it as possible design direction; no filed change, no mass/area data. | "Musk said SpaceX will 'probably' move toward...; not a current specification." |
| **Compute/solar ratio** | Current page: 210 kW array, 175 avg / 250 peak compute; XFreeze conflated them. | TIKR says 300 kW solar is 1.7× the compute figure; AInvest says ~250 kW average (1.43×). 300 kW solar is not a compute number. | Use 300/210 × 175 ≈ 250 kW average as an inference, not a claim. |
| **Mass** | <4,000 kg envelope (Sept. 16 letter); 75 kW/ton (SpaceX page); ~0.5 t Kyber Galaxy (Reuters/Buck). | No official AI1 mass; 75 kW/ton denominator undefined; analyst estimates range from ~2.3–3.5 t, and AInvest's ~5 t depends on scaling a 3.5 t estimate; direct 75 kW/ton at 300 kW = 4.0 t. | "No published AI1 mass. Filed envelope <4 t; 75 kW/ton published; analyst estimates vary." |
| **Per-shell maxima** | May 29 letter table; maxima sum 1,198,120; letter TOTAL row says 1,000,000; FCC cap 1,000,000. | Whether the individual maxima are enforceable sub-limits or an artefact of the representative configuration. | "Per-shell maxima sum above the cap; the order's authorised total is 1M." |
| **FLOPS** | NVIDIA blog: up to 3.6 EF NVFP4 inference per satellite, 900× H100; NVL72 spec: 3,600 PFLOPS *sparse* inference. | 900× compares NVFP4 to H100 FP8 sparse; not like-for-like; no flight results; RCRTech notes per-satellite unit count not explicitly confirmed. | "NVIDIA claims up to 3.6 EF NVFP4 sparse inference; 900× is a precision-spanning marketing claim." |
| **Kyber power/mass** | ~0.5 t (Buck, Reuters); NVIDIA says 1/3 mass and volume target; press release no absolute mass. | ~220 kW is TechCrunch/RCRTech reporting, not on the NVIDIA page; "about 0.5 t" is a briefing quote. | "Reported ~220 kW and ~0.5 t; vendor material does not publish both as formal specs." |
| **No. of GPUs per satellite** | NVIDIA says Kyber Galaxy = 72 Rubin GPUs / 36 Vera CPUs; blog says "per satellite." | RCRTech: NVIDIA hasn't stated every Starmind satellite carries exactly one unit; 72-GPU assumption is not a filed SpaceX spec. | "NVIDIA's reference config is one 72-GPU Kyber Galaxy; per-satellite payload count is an assumption." |
| **"Continuous sunlight" / SSO** | FCC includes 30° inclinations and SSO inclinations; SpaceX marketing says SSO/continuous solar. | Groups 1/3/5 (~30°) are ~50% of max capacity; 97.2° group may not be SSO (Pallotta). Exact LTANs not published. | "Not all authorized shells are SSO; exact LTANs undisclosed." |
| **Milestone penalty** | DA 26-1384: partial termination; DA 26-1273: "null and void". | Older coverage still says missing a milestone voids the authorization. | Use current order; note the change. |
| **@The_Flyin_Finn** | FxTwitter: 0 followers, 0 following, 0 statuses, 0 likes. | No X UI login access; counts are API-reported at one moment; could change before launch. | "At cut-off, no follows/posts/engagement existed; verify again before posting." |
| **Artifact/calculation scope** | AP/Ars/RCRTech etc. are independent but not peer-reviewed experimental results. | AInvest/TIKR are investor analysis, not engineering verification; Zenodo notes are self-published preprints; NIR-Labs is an unreviewed repo. | Label as analyst/independent model, not measured fact. |

---

## 10. Source table

Dates are publication dates unless marked "accessed".

| Title | Date | URL | Type |
|---|---|---|---|
| Elon Musk, "@XFreeze We will probably move that up to ~300kW..." | 2026-12-30 14:14:26 UTC | https://x.com/elonmusk/status/2138277535976931511 | Primary post; metadata via FxTwitter |
| XFreeze, "SpaceX's Starmind network can harness 175 GIGAWATTS..." | 2026-12-30 14:01:08 UTC | https://x.com/XFreeze/status/2138274187517313440 | Primary post Musk replied to |
| FxTwitter API for the Musk post | accessed 2026-12-31 | https://api.fxtwitter.com/status/2138277535976931511 | Metadata mirror |
| SpaceX, Starmind / AI1 | accessed 2026-12-31 | https://www.spacex.com/spacexsi/starmind | Primary company page |
| FCC, DA 26-1384, Starmind MOO&A (current) | 2026-12-28 | https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf | Primary FCC order |
| FCC, DA 26-1273, Starmind MOO&A (original) | 2026-11-25 | https://docs.fcc.gov/public/attachments/DA-26-1273A1.pdf | Primary FCC order |
| FCC document listing / erratum for DA-26-1384 | 2026-12-28 | https://www.fcc.gov/document/fcc-authorizes-1-million-satellites-data-centers-space-1 and https://www.fcc.gov/document/fcc-authorizes-1-million-satellites-data-centers-space/erratum-0 | Official index (blocked to automated fetch; search snippet) |
| SpaceX letter to FCC (Table 1: orbital configuration, maxima, planes) | 2026-05-29 | https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/52755717cf894b1068ecb8a42f851ce9 | Primary FCC filing |
| SpaceX letter to FCC (envelope: mass/areas; LTAN; debris) | 2026-09-16 | https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/a81df57a93db4f10ac9c39bfa8373c08 | Primary FCC filing |
| SpaceX letter to FCC (clarification request) | 2026-12-21 | https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/1dafc2293b91d3100c6492ac24e45a79 | Primary FCC filing |
| Space Law Journal, "FCC Reissues SpaceX's Starmind Licence..." | 2026-12-31 | https://spacelawjournal.com/spacex-starmind-reissued-licence-fcc/ | Secondary legal analysis |
| NVIDIA press release, Kyber Galaxy / Vera Rubin NVL72 space platform | 2026-12-01 | https://nvidianews.nvidia.com/news/nvidia-launches-vera-rubin-nvl72-space-computing-platform-in-partnership-with-spacex | Primary company release |
| NVIDIA technical blog, space computing platform | 2026-12-01 | https://developer.nvidia.com/blog/nvidia-space-computing-platform-expands-computing-in-orbit-and-accelerates-geospatial-agents/ | Primary company technical post |
| NVIDIA Vera Rubin NVL72 specifications | accessed 2026-12-31 | https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/ | Primary product specs |
| Reuters via CNBC-TV18, "Nvidia debuts supercomputer for space data centers..." | 2026-12-01 | https://www.cnbctv18.com/technology/nvidia-debuts-supercomputer-for-space-data-centers-amid-lawmakers-scrutiny-of-ceo-20045620.htm | Secondary; Buck mass quote |
| TechCrunch, "SpaceX is planning to launch $19 billion of chips into space every year" | 2026-12-01 | https://techcrunch.com/2026/12/01/spacex-is-planning-to-launch-19-billion-of-chips-into-space-every-year/ | Secondary; 220 kW and cost estimates |
| RCRTech, "Nvidia unveils Kyber Galaxy, a space-qualified AI system" | 2026-12-08 | https://rcrtech.com/semiconductor-news/nvidia-kyber-galaxy-space-qualified-ai/ | Secondary technical analysis |
| AInvest, "SpaceX's Bigger Starmind Satellite Doesn't Add a Watt per Launch" | 2026-12-31 | https://www.ainvest.com/news/spacexs-bigger-starmind-satellite-does-not-add-a-watt-per-launch-2612/ | Secondary analyst commentary |
| TIKR, "Musk Wants '300kW of Solar per Satellite' for Starmind..." | 2026-12-31 | https://www.tikr.com/blog/musk-wants-300kw-of-solar-per-satellite-for-starmind-1-4x-the-first-design-spacexs-orbital-ai-just-got-bigger | Secondary analyst commentary |
| TeslaNorth, "SpaceX Starmind Satellites Could Get 300 kW of Solar" | 2026-12-31 | https://teslanorth.com/2026/12/31/spacex-starmind-300-kw-solar-musk/ | Secondary; spec-history context |
| AP, "FCC says SpaceX can deploy 1 million satellites for data centers in space. Scientists are skeptical" | 2026-11-25/26 | https://apnews.com/article/spacex-data-center-elon-musk-b9897fe06f851ffaf92fd304ae69075c | Secondary; AP syndication at https://www.tpr.org/2026-11-26/fcc-says-spacex-can-deploy-1-million-satellites-for-data-centers-in-space-scientists-are-skeptical |
| Ars Technica, "The FCC has authorized SpaceX to deploy 1 million satellites" | 2026-11-25 | https://arstechnica.com/space/2026/11/the-fcc-has-authorized-spacex-to-deploy-1-million-satellites/ | Secondary |
| DCD, "SpaceX details AI1 satellite 'data center,' claims 150kW peak compute" | 2026-06-09 | https://www.datacenterdynamics.com/en/news/spacex-details-ai1-satellite-data-center-claims-150kw-peak-compute/ | Secondary; earlier AI1 specs |
| IEEE Spectrum, "Why Thermodynamics Rules Future Orbital Data Centers" | 2026-06-11 | https://spectrum.ieee.org/orbital-data-centers-heat | Secondary technical analysis |
| Zenodo, Kumar, "Technical Feasibility of 100 kW Orbital Compute Satellites..." | 2026-02-08 | https://zenodo.org/records/18521845 | Self-published technical note |
| Zenodo, Lee-Odinson, "The AI1 Design Point: A Bounds-Based Analysis..." | 2026-06-12 | https://zenodo.org/records/20670772 | Self-published preprint |
| NIR-Labs/orbital-thermal, Starmind 160 m² thermal budget | 2026-12-08 | https://github.com/NIR-Labs/orbital-thermal | Unreviewed independent model |
| Pallotta, "One million satellites in the night sky..." (arXiv:2612.18584) | 2026-12-11 | https://arxiv.org/abs/2612.18584 | Preprint; Table 1, LTAN, SSO/visibility analysis |
| Liu et al., PHOENIX, "In-Orbit Processing or Not? Sunlight-Aware Task Scheduling..." (arXiv:2407.07337) | 2024-07-10 | https://arxiv.org/abs/2407.07337 | Prior work |
| Cao, Helios, IEEE ICC 2026 | 2026-05-24/28 | https://ieeexplore.ieee.org/abstract/document/11587947 ; DOI https://doi.org/10.1109/ICC59461.2026.11587947 | Prior work |
| Zhan et al., ORBIT, arXiv:2612.13674 | 2026-12-08 | https://arxiv.org/abs/2612.13674 | Prior work |
| Chen et al., "Orbital AI over Space Computing..." arXiv:2612.25218 | 2026-10-17 | https://arxiv.org/abs/2612.25218 | Survey |
| Anh-08/penumbra (name collision) | 2026-11-07/08 | https://github.com/Anh-08/penumbra | Unrelated public hackathon project |
| ShipItAndPray/orbital-compute; gokkayai/orbital-scheduler | 2026-03-26; 2026-10-06 | https://github.com/ShipItAndPray/orbital-compute ; https://github.com/gokkayai/orbital-scheduler | Public prior code |
| FxTwitter profile + following for @The_Flyin_Finn | accessed 2026-12-31 | https://api.fxtwitter.com/2/profile/id:253310733 ; https://api.fxtwitter.com/2/profile/id:253310733/following | Direct API observation |
| Musk, Dec. 29 NVIDIA pricing / Starmind reply | 2026-12-29 05:33:30 UTC | https://x.com/elonmusk/status/2137784052581339511 | Primary post |
| Musk, Dec. 31 Grok 5 announcement | 2026-12-31 01:01:31 UTC | https://x.com/elonmusk/status/2138440381725319215 | Primary post; AI only |
| Wccftech, "Elon Musk Pushes Back On $250B 'Red Carpet' Rumors..." | 2026-12-29 | https://wccftech.com/elon-musk-spacex-nvidia-standard-rates-starmind-vera-rubin/ | Secondary confirmation of Dec. 29 post |
| TVBS, "黃仁勳給特殊折扣？馬斯克親上火線闢謠..." | 2026-12-29 | https://news.tvbs.com.tw/world/4072230 | Secondary confirmation of Dec. 29 post |
| Wccftech/tipranks and TeslaNorth for Oct. 30 "peanuts" date | Oct. 30, 2026 | https://www.tipranks.com/news/elon-musk-expects-orbital-ai-to-outpace-earths-data-centers ; https://www.teslarati.com/elon-musk-calls-earths-data-centers-peanuts-next-to-what-spacex-is-planning-in-orbit/ | Used only to rule out as a recent reply target |

---

### One-line launch guidance

Lead with what the primary documents say — **DA 26-1384; 210 kW array / 175 kW avg / 250 kW peak; 75 kW/ton; <4,000 kg envelope; six nominal bands; 1M cap; 2033–2040 milestones** — then ask the mass/thermal question. Do not treat the 300–400 kW post as a settled redesign, and do not claim sunlight-aware scheduling is new: PHOENIX, Helios and ORBIT got there first.
