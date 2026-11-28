# Penumbra: compute that follows the sun

Sources: bracketed numbers refer to docs/RESEARCH.md citations. [I] = our inference, not a sourced fact. Simulated = produced by the Penumbra POC, never measured on orbit.

## The problem
Orbital compute is moving from filings to hardware. SpaceX applied for up to 1,000,000 "Orbital Data Center" satellites with optical inter-satellite links [1]. The FCC granted part of it on Nov 25, 2026, but Ars notes the grant "does not establish that orbital data centers are technically or economically viable" [3].

Power is the binding constraint today. Google's prototype carries four TPUs and generates up to 1 kW, yet its power budget lets it run only one TPU, for about 20 minutes at a time [6]. Its first prompt had to fit inside a single ground-station pass [11].

## The idea
Penumbra is a power-aware workload scheduler for orbital compute. It places jobs using eclipse windows and battery state. [I] Higher useful compute per watt is the value. ROADMAP: thermal headroom and downlink contact as scheduling inputs; not in the POC.

## What we are building (POC)
- Public inputs only: CelesTrak orbital data, SGP4, solar geometry [I; see RESEARCH.md Need 1 "Executability"].
- Computes eclipse and sunlit windows for a Starlink subset. Eclipse is computed per orbit, not assumed, because SSO and 30-degree shells differ [I]. Both shell types appear in the FCC grant [2].
- Assigns synthetic jobs to sunlit satellites and compares against a naive baseline on energy drawn from battery and deadline misses.
- Every figure is labelled SIMULATED. No POC results are claimed on this page. Job and power models are synthetic.

## Why now
- Peers are in orbit: Google Suncatcher prototype (Oct 1, 2026) [7]; Starcloud-1 with an H100 [8][9]; Nvidia space compute modules [10].
- Power per satellite is the scarce quantity in announced plans (Starcloud-2 at 7 kW, company plans, unverified) [9].
- SpaceX already runs fleet-scale automation: collision avoidance with no human in the loop [12]. This shows fleet orchestration capability. It does not show a compute scheduler exists, and we make no claim either way [I].

## Positioning
A policy-testing tool: try scheduling policies against public orbits before hardware exists. Not a claim that any operator lacks a scheduler.

## Caveats
- Most sources were read as search excerpts; the FCC order [2] was an excerpt. [5] is secondary and [9] contains company plans.
- No independent source found for "~8x solar yield" or "near-constant sunlight"; we do not use them.

Citations: see docs/RESEARCH.md [1]-[18].
