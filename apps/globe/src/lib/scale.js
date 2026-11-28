// Scale presets for the globe. "real" is the CelesTrak snapshot (tracked, SGP4).
// The other presets are PROJECTED: a seeded synthetic shell model, not tracked satellites.

/** @type {readonly {id:string,label:string,count:number}[]} count 0 means the real snapshot. */
export const SCALE_PRESETS = Object.freeze([
  { id: "real", label: "Real snapshot", count: 0 },
  { id: "10k", label: "10k", count: 10_000 },
  { id: "100k", label: "100k", count: 100_000 },
  { id: "1m", label: "1M", count: 1_000_000 },
]);

/** Fixed seed so every run of a preset generates the same constellation. */
export const SYNTHETIC_SEED = 20261127;

export function presetById(id) {
  const p = SCALE_PRESETS.find((x) => x.id === id);
  if (!p) throw new RangeError(`presetById: unknown scale ${id}`);
  return p;
}

export function isSynthetic(preset) {
  return preset.count > 0;
}
