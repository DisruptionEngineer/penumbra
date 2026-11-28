# Scaling the globe to 1M satellites (PROJECTED, not tracked)

Status: the GPU point layer, the scale control, the PROJECTED panel and a headless benchmark are
in place. The 1M render was measured in headless Chrome on one machine (numbers below). The 30 fps
target is NOT met: the measured rate is about 13 to 19 fps at 1M. No result here is an estimate.

## What is real and what is projected

- Real: the CelesTrak-style snapshot in apps/web/data/starlink-snapshot.json (16 satellites). They are
  propagated with SGP4 (satellite.js) on the server, as before.
- Projected: every satellite in the 10k, 100k and 1M presets. They come from a deterministic seeded
  shell model and are labelled "PROJECTED, not tracked" in the UI. Scheduling and power figures are
  SIMULATED.

## Shell model (apps/web/src/lib/synthetic-shell.ts)

1. Altitude from mean motion: a = cbrt(mu * (T / 2pi)^2), altitude = a - R_E, with T = 86400 / n.
2. Shells: real satellites are grouped greedily by inclination (tolerance 2 deg). Each shell
   stores the mean inclination, mean altitude, altitude standard deviation (floor 5 km), count and
   weight (count / total).
3. Generation: mulberry32 PRNG with fixed seed 20261127 (apps/web/src/lib/scale.ts). Altitude is drawn
   from N(mean, std) clamped to [160, 2000] km, RAAN and phase uniform in [0, 2pi). Output is Float32Array
   typed arrays. The same seed gives the same set.
4. Position: circular orbit, ECI = a * (cosO cos u - sinO sin u cos i, sinO cos u + cosO sin u cos i,
   sin u sin i) with u = phase + n t. The GPU vertex shader (src/lib/point-shader.ts) computes the same
   maths; projectSynthetic() in synthetic-shell.ts is the CPU mirror.
5. Eclipse: cylindrical Earth shadow. A satellite is in shadow if it is behind the Earth (dot with
   the sun vector < 0) and its perpendicular distance to the Earth-sun axis is below R_E.

## Rendering path

- One WebGL2 canvas (src/components/SyntheticLayer.tsx, src/lib/point-layer.ts) draws the synthetic
  set with gl.POINTS. Four Float32Array attributes (altitude, inclination, RAAN, phase) are uploaded
  once with bufferData. There are no per-satellite objects. Orbit maths runs in the vertex shader each frame.
- Real-snapshot mode uses the existing 2D canvas and the 16 SGP4 dots. The GPU layer is not mounted there.
- The page reads `?scale=real|10k|100k|1m` on load. The scale buttons are in the header.

## Eclipse fraction

For a circular orbit at radius r and beta angle, eclipse fraction = acos(sqrt(1 - (R_E/r)^2) /
|cos beta|) / pi. The shell fraction averages this over uniformly distributed RAAN
(shellEclipseUniformRaan), with beta = asin(n . s), n = (sinO sin i, -cosO sin i, cos i),
s = (cos d, 0, sin d), d = sun declination. The constellation fraction is the shell-weighted mean.

Test: at an equinox sun (d = 0), 2000 generated sats sampled over 90 min at 60 s steps agree with
the analytic shell fraction within 2 percentage points (synthetic-shell.test.ts).

## Extrapolation (apps/web/src/lib/extrapolate.ts, panel: src/components/ProjectedPanel.tsx)

Every number is a SIMULATED/PROJECTED result from these formulas:

- sunlitFraction = 1 - eclipseFraction
- litSatellites = N * sunlitFraction
- solarComputeMw = litSatellites * min(solarKwPerSat, computeKwPerSat) / 1000
- naiveBatteryDrawMw = N * computeKwPerSat / 1000 (battery-only design, all sats drawing continuously)
- stalledSatellites = N * (weight of shells where computeKw * eclipseHours > batteryKwh)

Power assumptions (solarKwPerSat = 1.0, computeKwPerSat = 0.5, batteryKwhPerSat = 0.5) are
placeholder defaults, not sourced figures. They are labelled as assumptions in the UI. No real filing is cited here.

Tests (src/lib/extrapolate.test.ts): sunlit + eclipse = 1; linear scaling in N; min(solar, compute)
rule; naive draw = N * computeKw; zero battery stalls every satellite; negative or non-integer N rejected.

## Performance: measured (headless, SIMULATED scheduling, PROJECTED satellites)

Machine: Mac mini (mac-mini.local), Apple M4, 10 CPU cores, 24 GB RAM, macOS 15.6 (darwin 24.6.0),
Node v24.22.2 (the version recorded by the benchmark JSON; the interactive shell reports v25.6.1 from another install). Browser: Google Chrome (headless, `--headless=new`), WebGL renderer
"ANGLE (Apple, ANGLE Metal Renderer: Apple M4)", i.e. Metal hardware GL, not software rendering.
Viewport 1280x800, device pixel ratio 1. Production build (`next start`).

Command for every row: `node scripts/bench-1m.mjs --scale=<preset> --seconds=10`
(from apps/web; the script starts `next start` itself and drives Chrome over the DevTools protocol).

Each row is one run of 10 s of requestAnimationFrame timestamps after the GPU layer has drawn.
`generate` is the CPU time to build the Float32Array set; `upload` is the bufferData time. Page
load is the Page.loadEventFired time from navigation.

| run | scale | satellites | fps | frame mean ms | frame p50 ms | frame p95 ms | page load ms | generate ms | upload ms |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1M | 1,000,000 | 15.6 | 64.1 | 50.0 | 133.3 | 153 | 26.0 | 2.7 |
| 2 | 1M | 1,000,000 | 13.3 | 75.3 | 66.7 | 133.4 | 164 | 23.7 | 2.8 |
| 3 | 1M | 1,000,000 | 18.6 | 53.8 | 49.9 | 116.7 | 218 | 24.2 | 4.3 |
| 4 | 100k | 100,000 | 16.5 | 60.8 | 50.1 | 133.4 | 126 | 4.3 | 0.7 |
| 5 | 10k | 10,000 | 16.4 | 60.8 | 50.0 | 133.3 | 175 | 1.4 | 1.1 |
| 6 | real snapshot | 16 (tracked, 2D canvas) | 15.9 | 62.9 | 66.7 | 133.3 | 135 | n/a | n/a |

Summary of measured 1M numbers over three runs: fps 13.3 to 18.6 (median 15.6); frame mean 53.8 to
75.3 ms; page load 153 to 218 ms; generate 23.7 to 26.0 ms; upload 2.7 to 4.3 ms.

Interpretation (measured, not estimated):
- The 30 fps target is not met at 1M on this machine in this harness. Measured rate is about half that.
- The rate is the same at 10k, 100k and 1M, and in the real-snapshot mode with 16 satellites. So the frame
  time here is not driven by the point count. Inference, not measured: the limit is likely the
  compositor or 2D overlay path, not the vertex work. We have not profiled, so the bottleneck is unconfirmed.
- CPU cost of the draw submission is about 0.03 ms per frame (cpuSubmitMsPerFrame), so the
  JavaScript side is not the bottleneck.
- Frame-time distribution is coarse: most frames land on the 16.7 / 33 / 50 / 66 / 83 / 133 ms
  vsync multiples. That is why p50 is 50 ms in several runs. Treat the fps figures as a bounded measurement,
  not a precise benchmark.

Not measured: real GPU frame completion (submission time only); other machines or browsers; Safari or
Firefox; mobile; interaction (drag, click) during the run; memory use at 1M.

## Known limits

- The SGP4 real snapshot is 16 satellites. The 1M figures are for PROJECTED points only and do not show that
  1M real satellites can be tracked or scheduled.
- Scheduling and power figures are SIMULATED. Nothing here is an operator or filing figure.
