import { subSolarPoint } from "./sun.js";

const DEG = Math.PI / 180;

/**
 * Terminator: the great circle 90 degrees from the sub-solar point, where the
 * sun is on the horizon. Returned as [lon, lat] degree pairs, closed.
 * Parameterised by bearing around the sub-solar point, so it is valid at every
 * date (including equinoxes, when it is a meridian).
 * @param {Date} date
 * @param {number} [steps=180]
 * @returns {[number, number][]}
 */
export function terminatorRing(date, steps = 180) {
  const { lat: lat0, lon: lon0 } = subSolarPoint(date);
  const phi0 = lat0 * DEG;
  const lam0 = lon0 * DEG;
  const ring = [];
  for (let i = 0; i <= steps; i += 1) {
    const bearing = (2 * Math.PI * i) / steps;
    // Destination point at angular distance 90 deg from the sub-solar point.
    const sinPhi = Math.sin(phi0) * Math.cos(Math.PI / 2) + Math.cos(phi0) * Math.sin(Math.PI / 2) * Math.cos(bearing);
    const phi = Math.asin(Math.max(-1, Math.min(1, sinPhi)));
    const lam = lam0 + Math.atan2(
      Math.sin(bearing) * Math.sin(Math.PI / 2) * Math.cos(phi0),
      Math.cos(Math.PI / 2) - Math.sin(phi0) * sinPhi,
    );
    let lon = ((lam / DEG + 540) % 360) - 180;
    ring.push([lon, phi / DEG]);
  }
  return ring;
}
