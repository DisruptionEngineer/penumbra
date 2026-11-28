# Penumbra deck outline (10 slides)

Bracketed numbers = docs/RESEARCH.md citations. [I] = inference. SIM = simulated POC output (none claimed yet; fill from POC runs and label).

## 1. Title
Penumbra: compute that follows the sun. Power-aware scheduling for orbital compute.

## 2. The shift
Orbital data centers are filed and partly authorised. SpaceX applied for up to 1,000,000 satellites [1]; FCC granted in part Nov 25, 2026 [2].
Speaker note: Ars says viability is not established [3].

## 3. Peers are already in orbit
Google Suncatcher prototype launched Oct 1, 2026 [7]. Starcloud-1 carries an H100 [8][9]. Nvidia announced space compute modules [10].

## 4. The constraint is power, not silicon
Google's satellite: four TPUs, up to 1 kW, but only one TPU runs, for about 20 minutes at a time [6].

## 5. Contact windows could be scheduling inputs (ROADMAP)
First Google prompt fit in one Svalbard ground-station pass [11]. SpaceX V3 has 1 Tbps downlink per satellite [4] and optical inter-satellite links [1]. Using contact windows in scheduling is ROADMAP, not in the POC [I].

## 6. Orbit decides eclipse
Granted shells include 30-degree and sun-synchronous inclinations [2]. Eclipse differs between them [I]; Penumbra computes it with SGP4, not assumption.

## 7. What Penumbra does
Places jobs by eclipse and battery state [I]. ROADMAP: thermal headroom and downlink contact. Public inputs only (CelesTrak, SGP4) [RESEARCH.md Need 1].

## 8. POC and method
Starlink subset, synthetic jobs, scheduler vs naive baseline. Metrics: energy from battery, deadline misses. All numbers labelled SIMULATED. Results (SIMULATED, from apps/web/data/results.json; 16 satellites, 40 jobs, 6 h):
- Battery energy drawn: sunlit policy 0 Wh vs naive 633 Wh.
- Deadline misses: 0 vs 0.
- Solar energy used: sunlit 2667 Wh vs naive 2033 Wh.
- Stalled satellite-steps: 0 vs 57.

## 9. Why credible / why not duplicate
SpaceX runs fleet-scale automation: collision avoidance, no human in loop [12], conjunction screening [13]. We do not claim a compute scheduler is missing; no public statement found [RESEARCH.md]. Pitch: policy-testing tool.

## 10. Next steps and honest caveats
Next: tune power/thermal models, add real telemetry if a partner supplies it. Caveats: sources mostly excerpts; [5] secondary; [9] company plans; model parameters are synthetic. Alternatives considered and ranked lower: orbital risk ledger, rectenna siting (RESEARCH.md Ranking).
