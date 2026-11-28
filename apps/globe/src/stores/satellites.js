import { defineStore } from "pinia";
import { SCALE_PRESETS } from "../lib/scale.js";

/**
 * Selection, track, layer and scale state for the globe.
 * Layers: real snapshot, synthetic (PROJECTED), terminator. Scale applies to the synthetic layer.
 */
export const useSatelliteStore = defineStore("satellites", {
  state: () => ({
    selectedName: null,
    tracking: false,
    layers: { real: true, synthetic: false, terminator: true },
    scaleId: "real",
    scaleChoices: SCALE_PRESETS,
    railOpen: true,
    synthUpdateMs: null,
    synthCount: 0,
    synthLit: 0,
  }),
  actions: {
    select(name) {
      this.selectedName = name;
    },
    clear() {
      this.selectedName = null;
      this.tracking = false;
    },
    startTrack() {
      if (this.selectedName) this.tracking = true;
    },
    stopTrack() {
      this.tracking = false;
    },
    setScale(id) {
      this.scaleId = id;
      // A synthetic scale only makes sense with the synthetic layer on.
      if (id !== "real") this.layers.synthetic = true;
    },
    setLayer(name, on) {
      this.layers[name] = on;
    },
  },
});
