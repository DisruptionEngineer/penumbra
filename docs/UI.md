# Globe UI interaction model

Scope: the Penumbra globe (apps/web). Three layers only: satellites, orbits, terminator.

## Selection and tracking

- Click a satellite (real or synthetic) to select it. The info panel opens. Selecting does not start tracking.
- Press Track to follow the selected satellite. The camera stays centred on it as it moves.
- Esc or a click on empty globe leaves track mode first and keeps the selection. A second Esc or empty click clears the selection.

## Pan and Reset while tracking (decision)

Pan (◀ / ▶) and Reset view exit track mode explicitly and keep the current selection. They do not snap back to the satellite.

Reason: the track effect re-centres only when the satellite's sub-point changes. Relying on that effect meant a manual pan or reset was overridden on the next satellite step. An explicit exit is deterministic.

To follow the satellite again, press Track.

## Other

- Day/night terminator is drawn from the Sun direction.
- The scale control (Real, 10k, 100k, 1M) drives synthetic data; synthetic values are labelled PROJECTED.
- Third-party license and trademark notices: see THIRD_PARTY_NOTICES.md.
