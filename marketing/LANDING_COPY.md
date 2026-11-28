# Penumbra landing copy

Citations in brackets point to docs/RESEARCH.md. Keep them as footnotes on the page. Any number from the demo must carry a visible "Simulated" badge.

## Hero
Headline: Compute that follows the sun.
Sub: Power-aware scheduling for orbital compute. Test policies on public orbits before the hardware flies.
CTA: See the simulation  |  Read the research

## Problem
Orbital compute is limited by power. Google's prototype satellite generates up to 1 kW but can run only one of its four TPUs, for about 20 minutes at a time [6]. Every watt and every ground pass counts [11].

## What it does
- Eclipse-aware: sunlit and eclipse windows computed from public orbital data with SGP4 [I].
- Battery-aware placement of jobs across sunlit and eclipse windows [I].
- ROADMAP: thermal-headroom and downlink-contact-aware placement. Not in the POC.
- Baseline comparison: scheduler versus naive placement, on energy from battery and missed deadlines. SIMULATED.

## Why now
Orbital data centers have moved from filings to rulings: SpaceX's application for up to 1,000,000 satellites [1] was granted in part on Nov 25, 2026 [2]. Google, Starcloud and Nvidia are already building for orbit [7][8][10].

## Honest by design
- Every number is labelled Simulated or Measured. Demo numbers are Simulated.
- We do not claim any operator lacks a scheduler. Penumbra is a tool for testing policies.
- Public data only (CelesTrak, SGP4). No private telemetry.

## Footer sources
[1] FCC DA 26-113 · [2] FCC grant order · [6] TechCrunch on Google's satellite · [7] Google Suncatcher · [8] DCD Starcloud-1 · [10] DCD Nvidia · [11] Google Suncatcher first response. Full list: docs/RESEARCH.md.
