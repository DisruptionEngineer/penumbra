# Penumbra research: 3 overlooked needs, one pick

Date: 2026-11-27. Sources were found by web search on this date. For most I read only the search excerpt, not the full page. Labels: [V] = stated in a cited source, [I] = my inference.
Revision note: an earlier draft cited several pages I had not seen. Those citations and claims were removed or replaced after re-checking.

## Answer
Confirm #1 (power-aware scheduler for orbital compute). Confidence: medium-high.
The strongest new evidence is that Google's own orbital TPU prototype is scheduling-limited today. Its power budget allows one TPU to run at a time, for about 20 minutes [6].
Refinement: the benefit depends on orbit. Eclipse fraction differs between sun-synchronous and 30-degree shells [I]. The POC should compute it with SGP4 and not assume it.

## Context [V]
- SpaceX filed on Jan 30, 2026 for up to 1,000,000 "Orbital Data Center" satellites at 500-2,000 km, in 30-degree and sun-synchronous shells, with optical inter-satellite links [1]. SpaceX calls it a "first step towards becoming a Kardashev II-level civilization" [1].
- The FCC granted it in part and deferred in part, with conditions, on Nov 25, 2026. Granted shells: 550-568 km at 26-32 degrees, 565-585 km at 97.7 degrees, 686-718 km at 30 degrees, 707-744 km at 97.2 degrees, 946-978 km at 30 degrees, and 967-1002 km at 99.4 degrees [2]. Ars: the grant "does not establish that orbital data centers are technically or economically viable" [3].
- Starlink V3: 1 Tbps downlink and 160 Gbps uplink per satellite [4]. A secondary compilation says Starship carries up to 60 per launch [5].
- Peers: Google's Suncatcher prototype launched Oct 1, 2026 on Transporter-18 [7]. Starcloud-1 launched with an H100 in Nov 2025, in a ~325-350 km orbit [8][9]. Nvidia announced a space-specific Vera Rubin module for Aetherflux, Starcloud, Planet and others [10].

## Need 1: Power/thermal/contact-aware workload scheduler ("compute follows the sun")
Evidence
- Google's prototype satellite carries four TPUs and generates up to 1 kW. Its power budget means it can run only one TPU, for about 20 minutes at a time, "complicating the already tricky business of space-to-ground communications" [6].
- Google's first prompt was uplinked and downlinked during a single ground-station pass over Svalbard [11]. Next, Google will test TPUs "under thermal stress and radiation exposure" [11]. Power, thermal and contact windows are therefore live constraints on real hardware today.
- Starcloud-2 is planned at 7 kW and a 100 kW satellite in 2027, with a 40 MW data center targeted for the early 2030s (company plans, not verified) [9]. Power per satellite is the scarce quantity in these plans.
- The FCC-granted shells include 30-degree inclinations [2]. LEO satellites at those inclinations pass through Earth's shadow on most orbits [I, standard orbital mechanics]. Battery and eclipse-aware placement matters there. SSO shells may see little eclipse [I], and this must be computed.
- SpaceX has optical inter-satellite links [1] and 1 Tbps per V3 satellite [4]. That makes contact windows and routing scheduling inputs [I].
- SpaceX already runs automated, fleet-scale systems in a neighbouring domain: collision avoidance runs on its own satellites with no human in the loop, over 1,000 maneuvers a day [12], plus a conjunction-screening platform [13]. This shows SpaceX builds fleet orchestration. It does not show a compute scheduler exists. No public SpaceX statement on its compute scheduling was found, and absence of evidence is not evidence that none exists [I].
Why SpaceX would want it: it raises useful compute per watt and per launched kW, and makes utilisation measurable [I].
Executability: 8/10. Public inputs are enough (CelesTrak OMM/TLE, SGP4, solar geometry). No gated data is needed. Job and power models are simulated, so all numbers must be labelled simulated.

## Need 2: Ground rectenna/gateway siting and grid-interconnect intelligence for space-solar beaming
Evidence
- Aetherflux's Reason-1 is a single LEO power-transmission satellite under an FCC Part 5 experimental license. It will test "transmission of solar energy to a specially designed, terrestrial ground station" [14].
- Its filings list a probable ground receiver site at HELSTF, White Sands, NM [15].
- Its ground stations are planned as small portable 5-10 m units, and the Navy is working on the first [16].
- No SpaceX beaming program was found in this search [I].
Why SpaceX would want it: weak. SpaceX's filings emphasise on-orbit compute [1][2] [I].
Executability: 4/10. Real siting needs weather, grid-queue and land data, and some of that is gated. The only demand signal is one startup in an early demo [14][16]. I did not verify beam physics or per-pass energy.

## Need 3: Orbital risk/sustainability ledger (conjunctions, end of life, debris) for insurers and regulators
Evidence
- SpaceX files semiannual Starlink reports with the FCC under voluntary commitments [17]. Gen1 and Gen2 combined made 207,152 maneuvers from Dec 2025 to May 2026, and 355,000+ over the year [17][18]. SpaceX's threshold is 3e-7, against an industry standard of 1e-4 [17].
- A Birmingham space-sustainability professor warns of aggregate residual risk, with a million maneuvers lifetime-to-date possible by June 2027 [18].
- Per SpaceX's own AMOS paper, 20% of unmitigated high-risk conjunctions in H1 2026 came from the "Launch COLA Gap", and this applies across launch providers [13].
- A 1M-satellite system would add conjunction load [1][I].
Why SpaceX would want it: moderate. It lowers regulatory friction, but SpaceX already runs its own screening [12][13]. The buyers are mostly insurers and regulators, not SpaceX [I].
Executability: 6/10. Semiannual reports are public. Raw conjunction data (Space-Track) needs an account, which I did not verify. A third-party ledger's credibility is an open question.

## Ranking
| Need | Evidence strength | SpaceX pull | Executability | Verdict |
|---|---|---|---|---|
| 1 Scheduler | medium-high (Google hardware constraints are measured, SpaceX use is inferred) | high | 8 | Selected, confirmed |
| 3 Ledger | high on data, low on SpaceX demand | medium | 6 | Second |
| 2 Rectenna | low | low | 4 | Third |

## Caveats
- I found no independent source for the ~8x solar yield or "near-constant sunlight" claims. The POC computes eclipse from SGP4.
- Do not assert that SpaceX lacks a scheduler. Pitch #1 as a tool for testing scheduling policies on public orbits.
- Source [5] is a secondary compilation and [9] contains company plans. Treat both as indicative.
- Source [2] was read from a search-result excerpt of the FCC order, not the full PDF.

## Citations
[1] FCC DA 26-113, accepting SpaceX's Orbital Data Center application: https://docs.fcc.gov/public/attachments/DA-26-113A1.txt
[2] FCC grant order, Nov 25, 2026 (search-result excerpt): https://eu-assets.contentstack.com/v3/assets/blt23eb5bbc4124baa6/bltf4cdf2af47159e12/6b071c5f5506bb38bca5b0ec/FCC_report_and_order_on_SpaceX_Starmind_AI_constellation_11-25-2026.pdf
[3] Ars Technica, FCC authorizes 1M satellites: https://arstechnica.com/space/2026/11/the-fcc-has-authorized-spacex-to-deploy-1-million-satellites/
[4] Starlink V3 page: https://starlink.com/updates/starlink-version-3-satellites
[5] Starlink V3 specs compilation (secondary): https://cheatsheets.davidveksler.com/starlink-satellite-anatomy.html
[6] TechCrunch, Google's data center satellite (4 TPUs, 1 kW, one TPU for ~20 minutes): https://techcrunch.com/2026/10/30/googles-first-data-center-satellite-is-online-and-writing-poetry/
[7] Google, Suncatcher prototype in orbit (Transporter-18): https://blog.google/innovation-and-ai/models-and-research/google-research/project-suncatcher-prototype/
[8] DCD, Starcloud-1 reaches orbit with an H100: https://datacenterdynamics.com/en/news/starcloud-1-satellite-reaches-space-with-nvidia-h100-gpu-now-operating-in-orbit
[9] IEEE Spectrum, H100 in space (Starcloud-2 7 kW, 100 kW in 2027): https://spectrum.ieee.org/nvidia-h100-space
[10] DCD, Nvidia space compute modules: https://datacenterdynamics.com/en/news/nvidia-announces-space-compute-modules-including-vera-rubin
[11] Google, first response from Suncatcher, Oct 30, 2026: https://blog.google/innovation-and-ai/models-and-research/google-research/project-suncatcher-satellite-response/
[12] Starlink Collision Avoidance CONOPS: https://space-safety.starlink.com/docs/space-safety-articles/starlink_cola_conops/
[13] SpaceX AMOS 2026 paper, conjunction screening platform: https://amostech.com/TechnicalPapers/2026/ConjunctionRPO/Hoot.pdf
[14] Aetherflux Reason-1 FCC experimental application: https://apps.fcc.gov/els/GetAtt.html?id=390401&x=.
[15] Aetherflux NTIA record (HELSTF, White Sands): https://apps.fcc.gov/els/GetAtt.html?id=390408&x=.
[16] TechCrunch, Aetherflux $50M Series A: https://techcrunch.com/2025/04/02/space-solar-startup-aetherflux-raises-50m-to-launch-first-space-demo-in-2026/
[17] Martian Alpha, reading of SpaceX's Jul 1, 2026 FCC report: https://martianalpha.com/blog/starlink-collision-avoidance-fcc-report
[18] Space.com, Starlink avoidance maneuvers: https://www.space.com/space-exploration/satellites/every-spacex-starlink-satellite-has-to-dodge-a-collision-almost-weekly-and-experts-fear-the-worst
