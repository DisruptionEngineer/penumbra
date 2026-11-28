// Scale presets for the globe. "real" is the CelesTrak snapshot (tracked, SGP4).
// The other presets are PROJECTED: a seeded synthetic shell model, not tracked satellites.
export type ScaleId = "real" | "10k" | "100k" | "1m";

export interface ScalePreset {
  readonly id: ScaleId;
  readonly label: string;
  /** Number of synthetic points. 0 means the real snapshot path. */
  readonly count: number;
}

export const SCALE_PRESETS: readonly ScalePreset[] = [
  { id: "real", label: "Real snapshot", count: 0 },
  { id: "10k", label: "10k", count: 10_000 },
  { id: "100k", label: "100k", count: 100_000 },
  { id: "1m", label: "1M", count: 1_000_000 },
];

/** Fixed seed so every run of a preset generates the same constellation. */
export const SYNTHETIC_SEED = 20261127;

export function presetById(id: ScaleId): ScalePreset {
  const p = SCALE_PRESETS.find((x) => x.id === id);
  if (!p) throw new RangeError(`presetById: unknown scale ${id}`);
  return p;
}

export function isSynthetic(p: ScalePreset): boolean {
  return p.count > 0;
}
