#!/usr/bin/env node
// Headless benchmark for the PROJECTED point layer at a given scale (default 1M).
// Drives the locally installed Google Chrome over the DevTools protocol (WebSocket, Node built-ins
// only; Node 22+ provides global WebSocket and fetch). Starts `next start` itself on a free port
// unless PENUMBRA_BENCH_URL is set. Prints one JSON line with the measured numbers.
//
// Usage: node scripts/bench-1m.mjs [--scale=1m] [--seconds=10] [--width=1280] [--height=800]
// Env:   CHROME_BIN (default: /Applications/Google Chrome.app/Contents/MacOS/Google Chrome)
//        PENUMBRA_BENCH_URL (use an already-running server instead of starting one)
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir, cpus, totalmem, release, arch } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = /^--([^=]+)=(.*)$/.exec(a);
    if (!m) throw new Error(`bad argument ${a}`);
    return [m[1], m[2]];
  }),
);
const scale = args.scale ?? "1m";
const seconds = Number(args.seconds ?? 10);
const width = Number(args.width ?? 1280);
const height = Number(args.height ?? 800);
const CHROME = process.env.CHROME_BIN ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!["real", "10k", "100k", "1m"].includes(scale)) throw new Error(`unknown scale ${scale}`);
if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`bad --seconds ${args.seconds}`);

function freePort() {
  return new Promise((res, rej) => {
    const s = createServer();
    s.unref();
    s.on("error", rej);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });
}

async function waitFor(url, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }
  throw new Error(`timed out waiting for ${url}`);
}

async function jsonGet(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} -> HTTP ${r.status}`);
  return r.json();
}

// Minimal CDP client over WebSocket.
function cdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`${msg.error.message}`));
      else resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  };
  const opened = new Promise((res, rej) => {
    ws.onopen = () => res();
    ws.onerror = () => rej(new Error("CDP websocket error"));
  });
  return {
    opened,
    send(method, params = {}) {
      const mid = ++id;
      ws.send(JSON.stringify({ id: mid, method, params }));
      return new Promise((resolve, reject) => pending.set(mid, { resolve, reject }));
    },
    on(method, fn) {
      if (!listeners.has(method)) listeners.set(method, []);
      listeners.get(method).push(fn);
    },
    close: () => ws.close(),
  };
}

async function main() {
  let baseUrl = process.env.PENUMBRA_BENCH_URL;
  let server = null;
  if (!baseUrl) {
    const port = await freePort();
    baseUrl = `http://127.0.0.1:${port}`;
    server = spawn("npx", ["next", "start", "-p", String(port), "-H", "127.0.0.1"], {
      cwd: new URL("..", import.meta.url).pathname,
      stdio: ["ignore", "pipe", "pipe"],
    });
    server.stderr.on("data", () => {});
    await waitFor(`${baseUrl}/`, 60_000);
  }

  const profile = mkdtempSync(join(tmpdir(), "penumbra-bench-"));
  const debugPort = await freePort();
  const chrome = spawn(
    CHROME,
    [
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profile}`,
      "--headless=new",
      "--no-first-run",
      "--no-default-browser-check",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
      `--window-size=${width},${height}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  try {
    await waitFor(`http://127.0.0.1:${debugPort}/json/version`, 30_000);
    const targets = await jsonGet(`http://127.0.0.1:${debugPort}/json/list`);
    const page = targets.find((t) => t.type === "page");
    if (!page) throw new Error("no page target from Chrome");
    const cdp = cdpClient(page.webSocketDebuggerUrl);
    await cdp.opened;
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const url = `${baseUrl}/?scale=${scale}`;
    const navT0 = Date.now();
    const loaded = new Promise((res) => cdp.on("Page.loadEventFired", () => res(Date.now())));
    await cdp.send("Page.navigate", { url });
    const loadedAt = await Promise.race([loaded, sleep(120_000).then(() => null)]);
    if (loadedAt === null) throw new Error("page load event did not fire within 120 s");
    const pageLoadMs = loadedAt - navT0;

    // Wait until the GPU layer has uploaded and drawn at least one frame.
    const readStats = `JSON.stringify((() => { const g = window.__penumbraGl; return g ? {
      count: g.count, generateMs: g.generateMs, uploadMs: g.uploadMs,
      frames: g.frames, submitMsTotal: g.submitMsTotal, submitMsMax: g.submitMsMax,
      firstDrawAt: g.firstDrawAt } : null; })())`;
    // The real snapshot path mounts no GPU layer, so only synthetic presets wait for one.
    const synthetic = scale !== "real";
    let before = null;
    for (let i = 0; i < 240; i++) {
      const r = await cdp.send("Runtime.evaluate", { expression: readStats, returnByValue: true });
      before = JSON.parse(r.result.value ?? "null");
      if (!synthetic || (before && before.firstDrawAt !== null && before.frames > 0)) break;
      await sleep(250);
    }
    if (synthetic && (!before || before.firstDrawAt === null)) throw new Error("GPU point layer did not draw");
    const emptyStats = { count: 0, generateMs: 0, uploadMs: 0, frames: 0, submitMsTotal: 0, submitMsMax: 0, firstDrawAt: null };
    const beforeRaw = before;
    before = beforeRaw ?? emptyStats;
    const renderer = (
      await cdp.send("Runtime.evaluate", {
        expression: `(() => { const c = document.createElement("canvas"); const gl = c.getContext("webgl2");
          if (!gl) return "no webgl2"; const d = gl.getExtension("WEBGL_debug_renderer_info");
          return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); })()`,
        returnByValue: true,
      })
    ).result.value;

    // Measure a steady window: frames per second from requestAnimationFrame timestamps.
    const fpsExpr = `new Promise((resolve) => {
      const stamps = [];
      const t0 = performance.now();
      const tick = (t) => {
        stamps.push(t);
        if (t - t0 < ${seconds * 1000}) requestAnimationFrame(tick);
        else resolve(stamps);
      };
      requestAnimationFrame(tick);
    })`;
    const r = await cdp.send("Runtime.evaluate", { expression: fpsExpr, awaitPromise: true, returnByValue: true });
    const stamps = r.result.value;
    const deltas = stamps.slice(1).map((t, i) => t - stamps[i]);
    const sorted = [...deltas].sort((a, b) => a - b);
    const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))];
    const durationS = (stamps[stamps.length - 1] - stamps[0]) / 1000;
    const fps = deltas.length / durationS;
    const afterRaw = (await cdp.send("Runtime.evaluate", { expression: readStats, returnByValue: true })).result.value;
    const after = JSON.parse(afterRaw ?? "null") ?? emptyStats;
    const drawnFrames = after.frames - before.frames;
    const submitMsAvg = (after.submitMsTotal - before.submitMsTotal) / Math.max(1, drawnFrames);

    const result = {
      kind: "SIMULATED_RENDER_BENCHMARK",
      note: "Headless Chrome, software or emulated GPU as reported. Satellite positions are PROJECTED synthetic data, not tracked.",
      scale,
      satellites: synthetic ? after.count : "real snapshot (16 tracked)",
      gpuLayer: synthetic,
      webglRenderer: renderer,
      viewport: `${width}x${height}`,
      deviceScaleFactor: 1,
      seconds: Number(durationS.toFixed(2)),
      frames: deltas.length,
      fps: Number(fps.toFixed(2)),
      frameMs: {
        mean: Number((durationS * 1000 / deltas.length).toFixed(2)),
        p50: Number(pct(50).toFixed(2)),
        p95: Number(pct(95).toFixed(2)),
        max: Number(sorted[sorted.length - 1].toFixed(2)),
      },
      cpuSubmitMsPerFrame: Number(submitMsAvg.toFixed(3)),
      pageLoadMs,
      generateMs: Number(after.generateMs.toFixed(1)),
      uploadMs: Number(after.uploadMs.toFixed(1)),
      machine: {
        host: (await import("node:os")).hostname(),
        platform: `${process.platform} ${release()}`,
        arch: arch(),
        cpus: cpus()[0]?.model ?? "unknown",
        cpuCount: cpus().length,
        memGb: Number((totalmem() / 1024 ** 3).toFixed(1)),
        node: process.version,
      },
      command: `node scripts/bench-1m.mjs --scale=${scale} --seconds=${seconds} --width=${width} --height=${height}`,
      measuredAt: new Date().toISOString(),
    };
    console.log(JSON.stringify(result, null, 2));
    cdp.close();
  } finally {
    const chromeExited = new Promise((res) => chrome.once("exit", res));
    chrome.kill("SIGTERM");
    await Promise.race([chromeExited, sleep(10_000)]);
    // Chrome may still be flushing its profile; retry the delete rather than failing the run.
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    if (server) server.kill("SIGTERM");
  }
}

main().catch((err) => {
  console.error(`bench-1m failed: ${err.message}`);
  process.exitCode = 1;
});
