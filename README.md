# Penumbra

Power-aware workload scheduler for orbital compute. A proof-of-concept that places synthetic jobs on sunlit satellites and compares the result against a naive baseline.

Layout:

- `apps/web`: Next.js app (results page) and scheduler engine (satellite.js SGP4, eclipse and sun geometry).
- `docs/`: research notes and citations.
- `marketing/`: landing copy, one-pager, and deck outline.
- `BRIEF.md`: project brief and scope.

Run:

    cd apps/web
    npm install
    npm test
    npm run build
    npm run dev

Labelling: all scheduling and power figures are SIMULATED. Nothing here is measured on orbit. Orbit inputs are public CelesTrak data propagated with SGP4.
