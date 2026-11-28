# Globe UI

Scope: the Penumbra globe in apps/globe (CesiumJS 3D globe, Vue 3, Pinia, Vite). The earlier 2D canvas in apps/web is not described here.

## Base

- A CesiumJS 3D globe with the bundled offline NaturalEarthII imagery. No Ion token, no API keys, no Google tiles.
- Lighting, atmosphere and bloom are on. The camera opens at 22,000 km over 0, 20.
- The panel rail is at the top left. On narrow screens it moves to the bottom.

## Layers (rail: Layers)

- Real snapshot: CelesTrak satellites propagated with satellite.js, coloured sunlit (gold) or eclipse (slate). On by default.
- Synthetic (PROJECTED): a seeded synthetic constellation drawn as a Cesium PointPrimitiveCollection. Off by default. Labelled PROJECTED.
- Terminator: the day/night great circle. On by default.

## Scale (rail: Scale)

- Real snapshot (default), 10k, 100k, 1M. Choosing a synthetic scale turns the Synthetic layer on.
- Synthetic scales come from fitted shells of the real snapshot. They are not tracked satellites and are labelled PROJECTED.

## Selection and tracking

- Click a real satellite to select it. The selection card opens. Selecting does not start tracking.
- Track follows the selected satellite. Deselect clears the selection and leaves track mode.
- Synthetic points are not pickable.

## Comparison panel (rail: Sunlit-aware vs naive)

- Numbers come from data/results.json, copied from apps/web/data/results.json, and are shown as-is.
- Badged SIMULATED. Covers jobs completed and missed, battery energy drawn, solar energy used, and stalled satellite-steps.

## Performance readout (rail: Synthetic update cost)

- Shows the CPU time of the last synthetic point update, with the point count, labelled PROJECTED.
- Frame rate is not measured. The headless browser used for verification did not run animation frames, so no fps figure is reported.

## Not in this UI

- Flights, ships, cameras, traffic, earthquakes, FLIR, cockpit, voice or chat, and any API-key UI.
- Google photorealistic tiles and any server-side proxy that needs keys.
- Third-party license and trademark notices: see THIRD_PARTY_NOTICES.md.
