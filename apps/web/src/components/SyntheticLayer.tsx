"use client";

import { useEffect, useRef, useState } from "react";
import {
  createPointLayer,
  deletePointLayer,
  drawPointLayer,
  glStats,
  uploadSyntheticSet,
  type PointFrame,
  type PointLayer,
} from "../lib/point-layer";
import type { SyntheticSet } from "../lib/synthetic-shell";

interface Props {
  set: SyntheticSet;
  frame: PointFrame;
}

/**
 * Transparent WebGL2 canvas drawn over the 2D globe. Redraws on every animation frame while mounted.
 * Pointer events pass through to the 2D canvas underneath.
 */
export function SyntheticLayer({ set, frame }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<PointFrame>(frame);
  const [layer, setLayer] = useState<PointLayer | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const created = createPointLayer(canvas);
    if (!created) {
      setUnavailable(true);
      return;
    }
    setLayer(created);
    (window as unknown as { __penumbraGl?: typeof glStats }).__penumbraGl = glStats;
    return () => deletePointLayer(created);
  }, []);

  useEffect(() => {
    if (layer) uploadSyntheticSet(layer, set);
  }, [layer, set]);

  useEffect(() => {
    if (!layer) return;
    let alive = true;
    let raf = 0;
    const tick = () => {
      if (!alive) return;
      drawPointLayer(layer, frameRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [layer]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-label="Projected satellite points"
        data-testid="synthetic-layer"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      />
      {unavailable && (
        <div style={{ position: "absolute", top: 60, left: 12, color: "#f4a261", fontSize: 13 }}>
          WebGL2 is unavailable in this browser, so the PROJECTED point layer cannot be drawn.
        </div>
      )}
    </>
  );
}
