# Globe UI interaction model

Scope: the Penumbra globe (apps/web).

## Layers drawn on the canvas

- Day/night shaded disk: per-pixel shading from the Sun direction.
- Lat/lon graticule: lines every 30 degrees. Always on, not toggleable.
- Disk outline: always on.
- Day/night terminator: a great circle drawn from the Sun direction. Always on, not toggleable.
- Satellite dots (Real snapshot only): sunlit or eclipsed, coloured by the colour toggle.
- Synthetic points (PROJECTED scale): drawn by the GPU point layer; real dots are hidden.

There is no orbit layer. Orbit paths are not drawn.

## Toggles

- Scale: Real snapshot, 10k, 100k, 1M. Real snapshot is the default. The synthetic scales are labelled PROJECTED.
- Colour: sunlit / eclipse, or uniform. Affects the real satellite dots only.

## Selection and tracking

- Click a satellite (real or synthetic) to select it. The info panel opens. Selecting does not start tracking.
- Press Track to follow the selected satellite. The camera stays centred on it as it moves.
- Esc or a click on empty globe leaves track mode first and keeps the selection. A second Esc or empty click clears the selection.

## Pan and Reset while tracking (decision)

Pan (◀ / ▶) and Reset view exit track mode explicitly and keep the current selection. They do not snap back to the satellite.

Reason: the track effect re-centres only when the satellite's sub-point changes. Relying on that effect meant a manual pan or reset was overridden on the next satellite step. An explicit exit is deterministic.

To follow the satellite again, press Track.

## Other

- The scale control drives synthetic data; synthetic values are labelled PROJECTED.
- Third-party license and trademark notices: see THIRD_PARTY_NOTICES.md.
