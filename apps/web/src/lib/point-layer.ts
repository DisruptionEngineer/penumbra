// WebGL2 point layer for PROJECTED synthetic constellations. Four Float32Array attributes are
// uploaded straight from the SyntheticSet (no per-satellite objects); all orbit maths runs in the
// vertex shader. Timing counters live in glStats so the benchmark can read them.
import type { Vec3 } from "./geo";
import { pointFragmentShader, pointVertexShader } from "./point-shader";
import type { SyntheticSet, ViewBasis } from "./synthetic-shell";

/** Mutable counters read by scripts/bench-1m.mjs through window.__penumbraGl. */
export const glStats = {
  generateMs: 0,
  uploadMs: 0,
  count: 0,
  /** performance.now() of the first draw submitted after the last upload; null before that. */
  firstDrawAt: null as number | null,
  frames: 0,
  submitMsTotal: 0,
  submitMsMax: 0,
};

const UNIFORMS = ["uT", "uGmst", "uSun", "uCenter", "uEast", "uNorth", "uScale", "uPointPx"] as const;
type UniformName = (typeof UNIFORMS)[number];
const ATTRIBUTES = ["aAlt", "aInc", "aRaan", "aPhase"] as const;
type AttributeName = (typeof ATTRIBUTES)[number];

export interface PointFrame {
  /** Seconds since the window start. */
  tS: number;
  gmst: number;
  sun: Vec3;
  basis: ViewBasis;
  /** CSS size of the canvas and the globe disk radius, in CSS px. */
  widthCss: number;
  heightCss: number;
  radiusCss: number;
}

export interface PointLayer {
  readonly canvas: HTMLCanvasElement;
  readonly gl: WebGL2RenderingContext;
  readonly program: WebGLProgram;
  readonly vao: WebGLVertexArrayObject;
  readonly buffers: Record<AttributeName, WebGLBuffer>;
  readonly uniforms: Record<UniformName, WebGLUniformLocation | null>;
  count: number;
}

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("point-layer: createShader failed");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) ?? "";
    gl.deleteShader(sh);
    throw new Error(`point-layer: shader compile failed: ${log}`);
  }
  return sh;
}

/** Returns null when WebGL2 is unavailable, so callers can show a message instead of failing. */
export function createPointLayer(canvas: HTMLCanvasElement): PointLayer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, pointVertexShader());
  const fs = compile(gl, gl.FRAGMENT_SHADER, pointFragmentShader());
  const program = gl.createProgram();
  if (!program) throw new Error("point-layer: createProgram failed");
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`point-layer: link failed: ${gl.getProgramInfoLog(program) ?? ""}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const vao = gl.createVertexArray();
  if (!vao) throw new Error("point-layer: createVertexArray failed");
  gl.bindVertexArray(vao);
  const buffers = {} as Record<AttributeName, WebGLBuffer>;
  for (const name of ATTRIBUTES) {
    const buf = gl.createBuffer();
    if (!buf) throw new Error("point-layer: createBuffer failed");
    buffers[name] = buf;
    const loc = gl.getAttribLocation(program, name);
    if (loc < 0) throw new Error(`point-layer: attribute ${name} not found`);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 1, gl.FLOAT, false, 0, 0);
  }
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);

  const uniforms = {} as Record<UniformName, WebGLUniformLocation | null>;
  for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return { canvas, gl, program, vao, buffers, uniforms, count: 0 };
}

/** Uploads a generated set. Typed arrays are passed straight to bufferData; nothing is copied per satellite. */
export function uploadSyntheticSet(layer: PointLayer, set: SyntheticSet): void {
  const { gl, buffers } = layer;
  const t0 = performance.now();
  const sources: Record<AttributeName, Float32Array> = {
    aAlt: set.altKm,
    aInc: set.incRad,
    aRaan: set.raanRad,
    aPhase: set.phaseRad,
  };
  for (const name of ATTRIBUTES) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.bufferData(gl.ARRAY_BUFFER, sources[name], gl.STATIC_DRAW);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  layer.count = set.count;
  glStats.count = set.count;
  glStats.uploadMs = performance.now() - t0;
  glStats.firstDrawAt = null;
}

/** Draws one frame. Submission time is recorded in glStats; GPU completion is not waited on. */
export function drawPointLayer(layer: PointLayer, frame: PointFrame): void {
  const { gl, uniforms, canvas } = layer;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.floor(frame.widthCss * dpr) || canvas.height !== Math.floor(frame.heightCss * dpr)) {
    canvas.width = Math.floor(frame.widthCss * dpr);
    canvas.height = Math.floor(frame.heightCss * dpr);
  }
  const t0 = performance.now();
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (layer.count > 0) {
    gl.useProgram(layer.program);
    gl.bindVertexArray(layer.vao);
    gl.uniform1f(uniforms.uT, frame.tS);
    gl.uniform1f(uniforms.uGmst, frame.gmst);
    gl.uniform3f(uniforms.uSun, frame.sun[0], frame.sun[1], frame.sun[2]);
    gl.uniform3f(uniforms.uCenter, frame.basis.center[0], frame.basis.center[1], frame.basis.center[2]);
    gl.uniform3f(uniforms.uEast, frame.basis.east[0], frame.basis.east[1], frame.basis.east[2]);
    gl.uniform3f(uniforms.uNorth, frame.basis.north[0], frame.basis.north[1], frame.basis.north[2]);
    gl.uniform2f(uniforms.uScale, (2 * frame.radiusCss) / frame.widthCss, (2 * frame.radiusCss) / frame.heightCss);
    gl.uniform1f(uniforms.uPointPx, 2 * dpr);
    gl.drawArrays(gl.POINTS, 0, layer.count);
    gl.bindVertexArray(null);
    if (glStats.firstDrawAt === null) glStats.firstDrawAt = performance.now();
  }
  const dt = performance.now() - t0;
  glStats.frames += 1;
  glStats.submitMsTotal += dt;
  glStats.submitMsMax = Math.max(glStats.submitMsMax, dt);
}

export function deletePointLayer(layer: PointLayer): void {
  const { gl } = layer;
  for (const name of ATTRIBUTES) gl.deleteBuffer(layer.buffers[name]);
  gl.deleteVertexArray(layer.vao);
  gl.deleteProgram(layer.program);
}
