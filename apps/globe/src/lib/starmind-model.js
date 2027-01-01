// Shared Starmind shell metadata and Sun helper for the globe visualisation.
//
// The canonical sunlight / capacity results live in src/data/model.json and are built
// by scripts/build-model.mjs from the orbit audit in research/orbit-audit/.
// Everything here is SIMULATED / PROJECTED.
import { sunPositionEci } from "./sun.js";

export const DEG = Math.PI / 180;
export const RE_KM = 6371.0;
export const MU_KM3_S2 = 398600.4418;

/**
 * The six nominal Starmind shells in FCC DA 26-1384 (reissue of DA 26-1273).
 * Counts use the Pallotta (2026) model allocation, scaled to 1,000,000.
 * Shell 4's order value is 97.2°; the sun-synchronous inclination at 725.5 km is 98.263°.
 */
export const SHELLS = [
  {
    id: "s1",
    label: "Shell 01",
    altKm: 559,
    altLabel: "550–568 km",
    incDeg: 29.0,
    incLabel: "26–32°",
    kind: "mid",
    count: 83414,
    planesLabel: "10 sub-shells × 30 planes",
    filedMax: 99900,
  },
  {
    id: "s2",
    label: "Shell 02",
    altKm: 575,
    altLabel: "565–585 km",
    incDeg: 97.7,
    incLabel: "97.7°",
    kind: "sso",
    count: 83414,
    planesLabel: "10 sub-shells × 2 planes",
    filedMax: 99980,
  },
  {
    id: "s3",
    label: "Shell 03",
    altKm: 702,
    altLabel: "686–718 km",
    incDeg: 30.0,
    incLabel: "30°",
    kind: "mid",
    count: 206411,
    planesLabel: "25 sub-shells × 30 planes",
    filedMax: 249750,
  },
  {
    id: "s4",
    label: "Shell 04",
    altKm: 725.5,
    altLabel: "707–744 km",
    incDeg: 98.263,
    listedIncDeg: 97.2,
    incLabel: "97.2°*",
    kind: "sso",
    count: 206411,
    planesLabel: "22 sub-shells × 2 planes",
    filedMax: 244860,
  },
  {
    id: "s5",
    label: "Shell 05",
    altKm: 962,
    altLabel: "946–978 km",
    incDeg: 30.0,
    incLabel: "30°",
    kind: "mid",
    count: 210175,
    planesLabel: "25 sub-shells × 30 planes",
    filedMax: 249750,
  },
  {
    id: "s6",
    label: "Shell 06",
    altKm: 984.5,
    altLabel: "967–1002 km",
    incDeg: 99.4,
    incLabel: "99.4°",
    kind: "sso",
    count: 210175,
    planesLabel: "22 sub-shells × 2 planes",
    filedMax: 253880,
  },
];

export const TOTAL_SHELL_COUNT = SHELLS.reduce((sum, s) => sum + s.count, 0);

/** Unit Sun vector for a JS Date (ECI, equatorial frame). Used only for globe visuals. */
export function sunUnitAt(date) {
  const p = sunPositionEci(date);
  const len = Math.hypot(p.x, p.y, p.z);
  return { x: p.x / len, y: p.y / len, z: p.z / len, ra: Math.atan2(p.y, p.x) };
}
