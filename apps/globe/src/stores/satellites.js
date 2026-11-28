import { defineStore } from "pinia";

/** Selection and track state for satellites on the globe. */
export const useSatelliteStore = defineStore("satellites", {
  state: () => ({
    selectedName: null,
    tracking: false,
    showTerminator: true,
    railOpen: true,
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
  },
});
