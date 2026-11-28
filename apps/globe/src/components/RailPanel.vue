<script setup>
import { computed } from "vue";
import { useSatelliteStore } from "../stores/satellites.js";

const store = useSatelliteStore();
const selected = computed(() => store.selectedName);
</script>

<template>
  <aside class="rail" :class="{ collapsed: !store.railOpen }" data-testid="rail">
    <button class="rail-toggle" type="button" @click="store.railOpen = !store.railOpen" :aria-expanded="store.railOpen">
      {{ store.railOpen ? "Hide" : "Show" }} panel
    </button>
    <div v-if="store.railOpen" class="rail-body">
      <section class="card">
        <h2>Satellites</h2>
        <label class="row"><input type="checkbox" v-model="store.showTerminator" /> Day/night terminator</label>
        <p class="legend"><span class="dot sun"></span> Sunlit <span class="dot eclipse"></span> Eclipse</p>
      </section>
      <section v-if="selected" class="card" data-testid="selection">
        <h2>{{ selected }}</h2>
        <button type="button" @click="store.tracking ? store.stopTrack() : store.startTrack()">
          {{ store.tracking ? "Stop tracking" : "Track" }}
        </button>
        <button type="button" @click="store.clear()">Deselect</button>
      </section>
    </div>
  </aside>
</template>

<style scoped>
.rail { position: absolute; top: 12px; left: 12px; width: 240px; max-width: calc(100vw - 24px); z-index: 2; color: #e8eefc; font: 13px system-ui, sans-serif; }
.rail-toggle { background: rgba(14,20,36,.9); color: inherit; border: 1px solid #2b3a5c; border-radius: 6px; padding: 6px 10px; }
.rail-body { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.card { background: rgba(14,20,36,.88); border: 1px solid #2b3a5c; border-radius: 8px; padding: 10px; }
.card h2 { font-size: 14px; margin: 0 0 6px; }
.row { display: flex; gap: 6px; align-items: center; }
.legend { margin: 6px 0 0; display: flex; gap: 6px; align-items: center; }
.dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.dot.sun { background: #ffd166; }
.dot.eclipse { background: #4a5a78; }
button { margin-right: 6px; }
@media (max-width: 640px) {
  .rail { top: auto; bottom: 0; left: 0; right: 0; width: auto; max-width: none; }
  .rail-body { max-height: 40vh; overflow: auto; }
}
</style>
