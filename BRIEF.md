# Penumbra brief (orchestrator decisions, 2026-11-27)
Premise: SpaceX/Starlink is building space internet + orbital power/compute. Find 3 things they'll want but may not be thinking of.
Candidates (researcher must verify with citations, may replace):
 1. Power-aware workload scheduler for orbital compute ("compute follows the sun"): place/migrate jobs by eclipse windows, battery state, thermal headroom, downlink contact.
 2. Ground-side rectenna/gateway siting + grid-interconnect intelligence for space-solar power beaming.
 3. Orbital risk/sustainability ledger (conjunctions, EOL, debris) for insurers/regulators.
Selected to execute: #1 (public data: CelesTrak TLE/OMM, SGP4, no gated inputs). Working name: Penumbra.
POC: Next.js app in apps/web, satellite.js SGP4 + sun position -> eclipse/sunlit windows for a Starlink subset, a scheduler that assigns synthetic jobs to sunlit sats, compares vs naive baseline (energy-from-battery, deadline misses). Every number labelled simulated vs measured.
Marketing: landing page, 1-page pitch, 10-slide deck outline (md), claims all cited.
Constraints: no AWS/GCP/Azure hosting; no secrets in repo; cite sources; scope-exact.
