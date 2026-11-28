// PROJECTED synthetic constellation on a Cesium PointPrimitiveCollection.
// Positions are computed on the CPU from the typed-array SyntheticSet on each update. This is
// the honest cost of the Cesium path, and it is what gets measured. Points are not pickable.
import * as Cesium from "cesium";
import { eciAt, litEci } from "./synthetic-shell.js";
import { eciToLonLatAlt } from "./geo.js";

const LIT = Cesium.Color.fromCssColorString("#ffd166");
const DARK = Cesium.Color.fromCssColorString("#4a5a78");

/**
 * Create a point collection bound to `scene`.
 * update(set, tS, gmst, sunEci) rebuilds positions; returns counts and CPU time.
 */
export function createSyntheticPoints(scene) {
  const points = scene.primitives.add(new Cesium.PointPrimitiveCollection());
  const scratch = new Float64Array(3);
  return {
    points,
    /** @returns {{count:number, litCount:number, updateMs:number}} */
    update(set, tS, gmst, sunEci) {
      const t0 = performance.now();
      points.removeAll();
      let litCount = 0;
      for (let i = 0; i < set.count; i++) {
        eciAt(set, i, tS, scratch);
        const lit = litEci(scratch[0], scratch[1], scratch[2], sunEci);
        if (lit) litCount++;
        const g = eciToLonLatAlt(scratch[0], scratch[1], scratch[2], gmst);
        points.add({
          position: Cesium.Cartesian3.fromDegrees(g.lonDeg, g.latDeg, g.altM),
          pixelSize: 2,
          color: lit ? LIT : DARK,
        });
      }
      return { count: set.count, litCount, updateMs: performance.now() - t0 };
    },
    destroy() {
      scene.primitives.remove(points);
    },
  };
}
