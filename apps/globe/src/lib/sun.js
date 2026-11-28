/**
 * Low-precision solar position (Meeus-style), good to ~0.01 deg, enough to
 * place the day/night terminator and to test satellite eclipse.
 */

const DEG = Math.PI / 180;
const EARTH_RADIUS_KM = 6378.137;

/** Julian days since J2000.0 for a JS Date. */
export function daysSinceJ2000(date) {
  return date.getTime() / 86400000 - 10957.5;
}

/**
 * Sun position in the Earth-centred inertial (equatorial) frame, km.
 * @param {Date} date
 * @returns {{x:number,y:number,z:number}}
 */
export function sunPositionEci(date) {
  const n = daysSinceJ2000(date);
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360 + 360) % 360;
  const lambda = L + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG);
  const eps = 23.439 - 0.0000004 * n;
  const R_AU = 1.00014 - 0.01671 * Math.cos(g * DEG) - 0.00014 * Math.cos(2 * g * DEG);
  const AU_KM = 149597870.7;
  const r = R_AU * AU_KM;
  return {
    x: r * Math.cos(lambda * DEG),
    y: r * Math.cos(eps * DEG) * Math.sin(lambda * DEG),
    z: r * Math.sin(eps * DEG) * Math.sin(lambda * DEG),
  };
}

/**
 * Whether a satellite (ECI position, km) is in Earth's shadow, using a
 * cylindrical shadow model.
 * @param {{x:number,y:number,z:number}} sat
 * @param {{x:number,y:number,z:number}} sun ECI sun position, km
 * @returns {boolean} true when in shadow (eclipse)
 */
export function isInEclipse(sat, sun) {
  const sunLen = Math.hypot(sun.x, sun.y, sun.z);
  const ux = sun.x / sunLen;
  const uy = sun.y / sunLen;
  const uz = sun.z / sunLen;
  // Component of satellite position along the Earth->Sun axis.
  const along = sat.x * ux + sat.y * uy + sat.z * uz;
  if (along >= 0) return false; // sunward hemisphere is lit
  const perpX = sat.x - along * ux;
  const perpY = sat.y - along * uy;
  const perpZ = sat.z - along * uz;
  const perp = Math.hypot(perpX, perpY, perpZ);
  return perp < EARTH_RADIUS_KM;
}

/**
 * Sub-solar point (latitude, longitude, degrees) for the terminator.
 * @param {Date} date
 * @returns {{lat:number,lon:number}}
 */
export function subSolarPoint(date) {
  const n = daysSinceJ2000(date);
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360 + 360) % 360;
  const lambda = L + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG);
  const eps = 23.439 - 0.0000004 * n;
  const decl = Math.asin(Math.sin(eps * DEG) * Math.sin(lambda * DEG)) / DEG;
  const gmstDeg = ((280.46061837 + 360.98564736629 * n) % 360 + 360) % 360;
  const ra = Math.atan2(Math.cos(eps * DEG) * Math.sin(lambda * DEG), Math.cos(lambda * DEG)) / DEG;
  let lon = ((ra - gmstDeg) % 360 + 540) % 360 - 180;
  return { lat: decl, lon };
}
