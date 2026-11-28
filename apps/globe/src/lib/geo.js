// Pure geodesy helpers for the synthetic layer. No Cesium import, so tests run under node.
import { RE_KM } from "./synthetic-shell.js";

/** ECI (km) to geodetic lon/lat/alt (deg, deg, m) using GMST (rad). Allocation-free. */
export function eciToLonLatAlt(x, y, z, gmst) {
  const lon = Math.atan2(y, x) - gmst;
  const r = Math.hypot(x, y, z);
  const lat = Math.asin(z / r);
  const lonDeg = (((lon * 180) / Math.PI + 540) % 360) - 180;
  return { lonDeg, latDeg: (lat * 180) / Math.PI, altM: (r - RE_KM) * 1000 };
}

/** GMST (rad) for a JS Date. Low-precision, enough to place a moving point cloud. */
export function gmstRad(date) {
  const d = date.getTime() / 86400000 - 10957.5;
  const deg = ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360;
  return (deg * Math.PI) / 180;
}
