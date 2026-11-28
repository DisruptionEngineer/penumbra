import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SCALE_PRESETS, isSynthetic, presetById } from "./scale";

describe("scale presets", () => {
  it("offers the real snapshot plus 10k, 100k and 1M synthetic presets", () => {
    expect(SCALE_PRESETS.map((p) => p.id)).toEqual(["real", "10k", "100k", "1m"]);
    expect(presetById("1m").count).toBe(1_000_000);
    expect(presetById("100k").count).toBe(100_000);
    expect(presetById("10k").count).toBe(10_000);
  });

  it("treats only the real snapshot as tracked (count 0, not synthetic)", () => {
    expect(isSynthetic(presetById("real"))).toBe(false);
    expect(isSynthetic(presetById("1m"))).toBe(true);
  });

  it("rejects an unknown preset id", () => {
    expect(() => presetById("2m" as never)).toThrow(RangeError);
  });
});

describe("scale control is wired into the globe UI", () => {
  const globeSrc = readFileSync(resolve(__dirname, "../components/Globe.tsx"), "utf8");

  it("renders one button per preset from SCALE_PRESETS", () => {
    expect(globeSrc).toContain('role="group" aria-label="Scale"');
    expect(globeSrc).toMatch(/SCALE_PRESETS\.map\(\(p\) =>/);
    expect(globeSrc).toContain("data-scale={p.id}");
  });

  it("labels synthetic output as PROJECTED and mounts the panel", () => {
    expect(globeSrc).toContain("PROJECTED, not tracked");
    expect(globeSrc).toContain("<ProjectedPanel");
    expect(globeSrc).toContain("<SyntheticLayer");
  });
});
