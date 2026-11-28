"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ResultsFile } from "./ResultsPanel";
import { ResultsPanel } from "./ResultsPanel";
import type { GlobeData } from "../lib/globe-data";
import { stopTracking } from "../lib/selection";
import {
  clamp,
  inverseOrthographic,
  jobsForSat,
  orthographic,
  placementsAt,
  sunDot,
  type LatLon,
} from "../lib/geo";
import { DEFAULT_POWER, projectMetrics } from "../lib/extrapolate";
import { isSynthetic, presetById, SCALE_PRESETS, SYNTHETIC_SEED, type ScaleId } from "../lib/scale";
import {
  fitShells,
  generateSynthetic,
  viewBasis,
  type SyntheticSet,
} from "../lib/synthetic-shell";
import type { PointFrame } from "../lib/point-layer";
import { glStats } from "../lib/point-layer";
import { ProjectedPanel } from "./ProjectedPanel";
import {
  describeSynthetic,
  dismiss,
  NO_VIEW,
  nearestPoint,
  pickSynthetic,
  PICK_RADIUS_PX,
  selectSatellite,
  terminatorPoints,
  toggleTracking,
  type ViewState,
} from "../lib/selection";
import { SyntheticLayer } from "./SyntheticLayer";

interface Props {
  data: GlobeData;
  results: ResultsFile;
}

interface Dot {
  x: number;
  y: number;
  visible: boolean;
  lit: boolean;
  sat: number;
  placed: boolean;
}

const PLAY_MS = 120;

export function Globe({ data, results }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showSunlit, setShowSunlit] = useState(true);
  const [view, setView] = useState<ViewState>(NO_VIEW);
  const selected = view.selected?.kind === "real" ? view.selected.index : null;
  const synthSelected = view.selected?.kind === "synthetic" ? view.selected.index : null;
  const [center, setCenter] = useState({ lat: 15, lon: 0 });
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [scaleId, setScaleId] = useState<ScaleId>("real");
  const dotsRef = useRef<Dot[]>([]);

  const date = new Date(data.startMs + step * data.stepSec * 1000);

  // PROJECTED scale: a seeded synthetic constellation. Real snapshot stays the default and is tracked.
  const preset = presetById(scaleId);
  const synthetic = isSynthetic(preset);
  const shells = useMemo(() => fitShells(data.tles), [data.tles]);
  const syntheticSet: SyntheticSet | null = useMemo(() => {
    if (!synthetic) return null;
    const t0 = performance.now();
    const set = generateSynthetic(shells, preset.count, SYNTHETIC_SEED);
    glStats.generateMs = performance.now() - t0;
    return set;
  }, [synthetic, shells, preset.count]);
  const sunDeclRad = Math.asin(data.sunEci[3 * step + 2]);
  const projected = useMemo(
    () => (syntheticSet ? projectMetrics(shells, syntheticSet.count, sunDeclRad, DEFAULT_POWER) : null),
    [syntheticSet, shells, sunDeclRad],
  );
  const sunEciNow: [number, number, number] = [
    data.sunEci[3 * step],
    data.sunEci[3 * step + 1],
    data.sunEci[3 * step + 2],
  ];

  // Precomputed on the server: sub-satellite points and sub-solar point for this step.
  const frame = useMemo(
    () => ({
      sats: data.subPoints.map((track) => track[step] ?? null),
      sun: data.sun[step],
    }),
    [data.subPoints, data.sun, step],
  );

  const placed = useMemo(() => placementsAt(data.placements, step), [data.placements, step]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % data.steps), PLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, data.steps]);

  // ?scale=real|10k|100k|1m selects the preset on load (used by scripts/bench-1m.mjs).
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("scale");
    if (requested && SCALE_PRESETS.some((p) => p.id === requested)) setScaleId(requested as ScaleId);
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Draw: day/night shaded globe with graticule, then satellites.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(size.w * dpr);
    canvas.height = Math.floor(size.h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.w, size.h);

    const R = Math.min(size.w, size.h) * 0.42;
    const cx = size.w / 2;
    const cy = size.h / 2;
    const toScreen = (x: number, y: number) => ({ sx: cx + x * R, sy: cy - y * R });

    // Shade the disk per pixel (coarse grid for speed).
    const step2 = 3;
    for (let py = cy - R; py <= cy + R; py += step2) {
      for (let px = cx - R; px <= cx + R; px += step2) {
        const x = (px - cx) / R;
        const y = (cy - py) / R;
        const ll = inverseOrthographic(x, y, center.lat, center.lon);
        if (!ll) continue;
        const d = sunDot(ll.latDeg, ll.lonDeg, frame.sun.latDeg, frame.sun.lonDeg);
        const lit = clamp(0.5 + d * 2.5, 0.12, 1);
        ctx.fillStyle = `rgba(${Math.round(30 * lit + 8)},${Math.round(70 * lit + 12)},${Math.round(110 * lit + 20)},1)`;
        ctx.fillRect(px, py, step2, step2);
      }
    }

    // Graticule every 30 degrees.
    ctx.strokeStyle = "rgba(160,190,230,0.14)";
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 3) {
        const p = orthographic(lat, lon, center.lat, center.lon);
        if (!p.visible) { started = false; continue; }
        const { sx, sy } = toScreen(p.x, p.y);
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -90; lat <= 90; lat += 3) {
        const p = orthographic(lat, lon, center.lat, center.lon);
        if (!p.visible) { started = false; continue; }
        const { sx, sy } = toScreen(p.x, p.y);
        if (!started) { ctx.moveTo(sx, sy); started = true; } else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Outline.
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(120,160,220,0.5)";
    ctx.stroke();

    // Day/night boundary (terminator) as a great circle.
    ctx.strokeStyle = "rgba(201,162,39,0.5)";
    ctx.beginPath();
    let inArc = false;
    for (const q of terminatorPoints(frame.sun.latDeg, frame.sun.lonDeg, 180)) {
      const p = orthographic(q.latDeg, q.lonDeg, center.lat, center.lon);
      if (!p.visible) { inArc = false; continue; }
      const { sx, sy } = toScreen(p.x, p.y);
      if (!inArc) { ctx.moveTo(sx, sy); inArc = true; } else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Satellites. In PROJECTED mode the GPU layer draws the synthetic set instead, so skip real dots.
    const dots: Dot[] = [];
    if (synthetic) {
      dotsRef.current = dots;
      return;
    }
    frame.sats.forEach((ll, i) => {
      if (!ll) return;
      const p = orthographic(ll.latDeg, ll.lonDeg, center.lat, center.lon);
      const lit = data.sunlit[i]?.[step] === true;
      const isPlaced = placed.has(i);
      const { sx, sy } = toScreen(p.x, p.y);
      dots.push({ x: sx, y: sy, visible: p.visible, lit, sat: i, placed: isPlaced });
      if (!p.visible) return;
      const colour = showSunlit ? (lit ? "#ffd166" : "#5b6b85") : "#8ecae6";
      ctx.beginPath();
      ctx.arc(sx, sy, i === selected ? 6 : isPlaced ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = colour;
      ctx.fill();
      if (isPlaced) {
        ctx.strokeStyle = "#06d6a0";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (i === selected) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    dotsRef.current = dots;
  }, [frame, step, center, size, showSunlit, selected, data.sunlit, placed, synthetic]);

  const pointFrame: PointFrame = {
    tS: step * data.stepSec,
    gmst: data.gmst[step],
    sun: sunEciNow,
    basis: viewBasis(center.lat, center.lon),
    widthCss: size.w,
    heightCss: size.h,
    radiusCss: Math.min(size.w, size.h) * 0.42,
  };

  // Track target: the sub-satellite point of the selected satellite at the current step.
  const synthInfo =
    synthSelected !== null && syntheticSet
      ? describeSynthetic(syntheticSet, synthSelected, pointFrame.tS, pointFrame.gmst, pointFrame.sun)
      : null;
  const realSub = selected !== null ? frame.sats[selected] : null;
  const trackLat = view.tracking ? (synthInfo?.latDeg ?? realSub?.latDeg ?? null) : null;
  const trackLon = view.tracking ? (synthInfo?.lonDeg ?? realSub?.lonDeg ?? null) : null;
  useEffect(() => {
    if (trackLat === null || trackLon === null) return;
    setCenter((c) =>
      Math.abs(c.lat - trackLat) < 1e-6 && Math.abs(c.lon - trackLon) < 1e-6 ? c : { lat: trackLat, lon: trackLon },
    );
  }, [trackLat, trackLon]);

  // Esc leaves track mode, then clears the selection.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setView(dismiss);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Manual camera moves leave track mode, so the satellite no longer pulls the view back.
  function panBy(deg: number) {
    setView(stopTracking);
    setCenter((c) => ({ ...c, lon: wrapDeg(c.lon + deg) }));
  }
  function resetView() {
    setView(stopTracking);
    setCenter({ lat: 15, lon: 0 });
  }

  // Click selects the nearest satellite; a click on empty globe dismisses.
  function onPick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const realHit = nearestPoint(
      dotsRef.current.map((d) => ({ x: d.x, y: d.y, visible: d.visible, index: d.sat })),
      mx,
      my,
      PICK_RADIUS_PX,
    );
    if (realHit !== null) return setView(selectSatellite({ kind: "real", index: realHit }));
    if (synthetic && syntheticSet) {
      const hit = pickSynthetic(
        syntheticSet,
        { tS: pointFrame.tS, gmst: pointFrame.gmst, sun: pointFrame.sun, basis: pointFrame.basis },
        { cx: size.w / 2, cy: size.h / 2, radius: pointFrame.radiusCss },
        mx,
        my,
      );
      if (hit !== null) return setView(selectSatellite({ kind: "synthetic", index: hit }));
    }
    setView(dismiss);
  }

  const selName = selected !== null ? data.tles[selected]?.name : null;
  const selJobs = selected !== null ? jobsForSat(data.placements, selected) : [];
  const selNow = selected !== null ? placed.get(selected) : undefined;
  const selLit = selected !== null ? data.sunlit[selected]?.[step] === true : false;
  const litNow = frame.sats.reduce((n, _, i) => n + (data.sunlit[i]?.[step] ? 1 : 0), 0);

  return (
    <div style={{ position: "relative", width: "100vw", height: "100vh", overflow: "hidden" }}>
      <div ref={hostRef} style={{ position: "absolute", inset: 0 }}>
        <canvas
          ref={canvasRef}
          onClick={onPick}
          style={{ width: "100%", height: "100%", cursor: "crosshair", display: "block" }}
          aria-label="Orbit globe"
        />
        {syntheticSet && <SyntheticLayer set={syntheticSet} frame={pointFrame} />}
      </div>

      <header style={panel({ top: 12, left: 12 })}>
        <strong>Penumbra POC</strong> <span style={{ color: "#c9a227" }}>SIMULATED</span>
        <div style={{ color: "#9fb0c8", fontSize: 12, marginTop: 2 }}>
          Orbit data: CelesTrak snapshot, SGP4 via satellite.js. Scheduling and power figures are simulated.
        </div>
        <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }} role="group" aria-label="Scale">
          {SCALE_PRESETS.map((p) => (
            <button
              key={p.id}
              style={p.id === scaleId ? { ...btn, borderColor: "#c9a227", color: "#c9a227" } : btn}
              aria-pressed={p.id === scaleId}
              data-scale={p.id}
              onClick={() => setScaleId(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
        {synthetic && (
          <div style={{ color: "#c9a227", fontSize: 12, marginTop: 4 }}>
            PROJECTED, not tracked: {preset.count.toLocaleString("en-US")} synthetic satellites
          </div>
        )}
        <div style={{ marginTop: 8, display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button style={btn} onClick={() => setShowSunlit((v) => !v)}>
            {showSunlit ? "Colour: sunlit / eclipse" : "Colour: uniform"}
          </button>
          <button style={btn} onClick={resetView}>Reset view</button>
          <button style={btn} onClick={() => panBy(-20)}>◀</button>
          <button style={btn} onClick={() => panBy(20)}>▶</button>
        </div>
      </header>

      <footer style={panel({ bottom: 12, left: 12, right: 12 })}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button style={btn} onClick={() => setPlaying((p) => !p)}>{playing ? "Pause" : "Play"}</button>
          <input
            type="range"
            min={0}
            max={data.steps - 1}
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-label="Time scrubber"
            style={{ flex: 1 }}
          />
          <span style={{ fontVariantNumeric: "tabular-nums", fontSize: 12, minWidth: 210 }}>
            {date.toISOString().replace("T", " ").slice(0, 19)} UTC
          </span>
        </div>
        <div style={{ fontSize: 12, color: "#9fb0c8", marginTop: 4 }}>
          {synthetic ? "Real snapshot paused in PROJECTED mode" : `Sunlit now: ${litNow} / ${data.tles.length}`} · Placements now: {placed.size} · Sun at {frame.sun.latDeg.toFixed(1)}°,{" "}
          {frame.sun.lonDeg.toFixed(1)}°
        </div>
      </footer>

      <aside style={panel({ top: 12, right: 12, width: 320, maxHeight: "calc(100vh - 220px)", overflowY: "auto" })}>
        {syntheticSet && projected && (
          <>
            <ProjectedPanel count={syntheticSet.count} metrics={projected} power={DEFAULT_POWER} />
            <hr style={{ borderColor: "#223", margin: "12px 0" }} />
          </>
        )}
        <h2 style={{ fontSize: 15, margin: "0 0 6px" }}>Satellite</h2>
        <button style={btn} disabled={view.selected === null} onClick={() => setView(toggleTracking)}>
          {view.tracking ? "Stop tracking" : "Track"}
        </button>
        {synthInfo ? (
          <div style={{ fontSize: 13, lineHeight: 1.6, marginTop: 6 }}>
            <div><strong>Synthetic satellite {synthSelected}</strong></div>
            <div>Altitude: {synthInfo.altKm.toFixed(0)} km · Inclination: {synthInfo.incDeg.toFixed(1)}°</div>
            <div>Sunlit at this time: {synthInfo.lit ? "yes" : "no (eclipse)"}</div>
            <div>Sub-satellite point: {synthInfo.latDeg.toFixed(1)}°, {synthInfo.lonDeg.toFixed(1)}°</div>
          </div>
        ) : selName ? (
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <div><strong>{selName}</strong></div>
            <div>Sunlit at this time: {selLit ? "yes" : "no (eclipse)"}</div>
            <div>Running now: {selNow ? selNow : "idle"}</div>
            <div>Jobs over window: {selJobs.length === 0 ? "none" : selJobs.map((j) => `${j.jobId} (${j.steps} steps)`).join(", ")}</div>
          </div>
        ) : (
          <div style={{ fontSize: 13, color: "#9fb0c8" }}>Click a satellite dot to see its state and assigned jobs.</div>
        )}
        <hr style={{ borderColor: "#223", margin: "12px 0" }} />
        <ResultsPanel results={results} />
      </aside>
    </div>
  );
}

function wrapDeg(v: number): number {
  return ((((v + 180) % 360) + 360) % 360) - 180;
}

function panel(pos: React.CSSProperties): React.CSSProperties {
  return {
    position: "absolute",
    background: "rgba(8,12,22,0.86)",
    border: "1px solid #1d2a40",
    borderRadius: 6,
    padding: 10,
    ...pos,
  };
}

const btn: React.CSSProperties = {
  background: "#132035",
  color: "#d7e0ef",
  border: "1px solid #2a3b57",
  borderRadius: 4,
  padding: "4px 10px",
  fontSize: 12,
  cursor: "pointer",
};
