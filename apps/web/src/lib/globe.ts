import { degreesLat, degreesLong, eciToGeodetic, gstime, jday, propagate, sunPos, type SatRec } from "satellite.js";
import { wrapLon, type LatLon } from "./geo";

const DEG = Math.PI / 180;

/** Sub-satellite point (geodetic) at `date`, or null if SGP4 cannot propagate it. */
export function subpoint(satrec: SatRec, date: Date): LatLon | null {
  const pv = propagate(satrec, date);
  if (!pv || typeof pv.position === "boolean") return null;
  const geo = eciToGeodetic(pv.position, gstime(date));
  return {
    latDeg: degreesLat(geo.latitude),
    lonDeg: wrapLon(degreesLong(geo.longitude)),
    altKm: geo.height,
  };
}

/** Sub-solar point at `date` (geocentric; the Sun is far away, so geodetic adds nothing). */
export function subsolar(date: Date): LatLon {
  const sun = sunPos(
    jday(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      date.getUTCDate(),
      date.getUTCHours(),
      date.getUTCMinutes(),
      date.getUTCSeconds(),
      date.getUTCMilliseconds(),
    ),
  );
  const { x, y, z } = sun.rsun;
  const r = Math.hypot(x, y, z);
  return {
    latDeg: Math.asin(z / r) / DEG,
    lonDeg: wrapLon(Math.atan2(y, x) / DEG - gstime(date) / DEG),
    altKm: 0,
  };
}
