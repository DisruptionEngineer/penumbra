import * as satellite from "satellite.js";
import { isInEclipse, sunPositionEci } from "./sun.js";

/**
 * Build satellite records from a CelesTrak GP snapshot.
 * @param {{satellites: {name:string,line1:string,line2:string}[]}} snapshot
 * @returns {{name:string,satrec:object}[]}
 */
export function loadSatrecs(snapshot) {
  const out = [];
  for (const sat of snapshot.satellites ?? []) {
    const satrec = satellite.twoline2satrec(sat.line1, sat.line2);
    if (satrec.error) continue;
    out.push({ name: sat.name, satrec });
  }
  return out;
}

/**
 * Sunlit state for an ECI position (km) at `date`.
 * @returns {boolean} true when the satellite is sunlit, false in eclipse
 */
export function sunlitAt(eciKm, date) {
  return !isInEclipse(eciKm, sunPositionEci(date));
}

/**
 * Propagate one satellite to geodetic coordinates and sunlit state at `date`.
 * @returns {{name:string,lat:number,lon:number,altKm:number,sunlit:boolean}|null}
 */
export function propagate(record, date) {
  const { satrec, name } = record;
  const pv = satellite.propagate(satrec, date);
  if (!pv || !pv.position || typeof pv.position === "boolean") return null;
  const gmst = satellite.gstime(date);
  const geo = satellite.eciToGeodetic(pv.position, gmst);
  return {
    name,
    lat: satellite.degreesLat(geo.latitude),
    lon: satellite.degreesLong(geo.longitude),
    altKm: geo.height,
    sunlit: sunlitAt(pv.position, date),
  };
}

/** Propagate all records; drops those that fail at `date`. */
export function propagateAll(records, date) {
  const out = [];
  for (const record of records) {
    const p = propagate(record, date);
    if (p) out.push(p);
  }
  return out;
}
