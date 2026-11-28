<script setup>
import { computed } from "vue";
import { useSatelliteStore } from "../stores/satellites.js";
import { comparisonView } from "../lib/comparison.js";
import results from "../data/results.json";

const store = useSatelliteStore();
const selected = computed(() => store.selectedName);
const view = comparisonView(results);
const synthetic = computed(() => store.scaleId !== "real");
</script>

<template>
  <aside class="rail" :class="{ collapsed: !store.railOpen }" data-testid="rail">
    <button class="rail-toggle" type="button" @click="store.railOpen = !store.railOpen" :aria-expanded="store.railOpen">
      {{ store.railOpen ? "Hide" : "Show" }} panel
    </button>
    <div v-if="store.railOpen" class="rail-body">
      <section class="card" data-testid="layers">
        <h2>Layers</h2>
        <label class="row"><input type="checkbox" :checked="store.layers.real" @change="store.setLayer('real', $event.target.checked)" /> Real snapshot</label>
        <label class="row"><input type="checkbox" :checked="store.layers.synthetic" @change="store.setLayer('synthetic', $event.target.checked)" /> Synthetic <span class="badge">PROJECTED</span></label>
        <label class="row"><input type="checkbox" :checked="store.layers.terminator" @change="store.setLayer('terminator', $event.target.checked)" /> Terminator</label>
        <p class="legend"><span class="dot sun"></span> Sunlit <span class="dot eclipse"></span> Eclipse</p>
      </section>

      <section class="card" data-testid="scale">
        <h2>Scale</h2>
        <div class="row wrap">
          <button v-for="p in store.scaleChoices" :key="p.id" type="button"
            :aria-pressed="store.scaleId === p.id" :class="{ on: store.scaleId === p.id }"
            @click="store.setScale(p.id)">{{ p.label }}</button>
        </div>
        <p v-if="synthetic" class="note"><span class="badge">PROJECTED</span> Seeded synthetic shells, not tracked satellites.</p>
      </section>

      <section v-if="selected" class="card" data-testid="selection">
        <h2>{{ selected }}</h2>
        <button type="button" @click="store.tracking ? store.stopTrack() : store.startTrack()">
          {{ store.tracking ? "Stop tracking" : "Track" }}
        </button>
        <button type="button" @click="store.clear()">Deselect</button>
      </section>

      <section class="card" data-testid="results" aria-label="Simulated results">
        <h2>Sunlit-aware vs naive <span class="badge">{{ view.label }}</span></h2>
        <p class="note">{{ view.header }}</p>
        <table>
          <thead><tr><th>Metric</th><th>Sunlit</th><th>Naive</th></tr></thead>
          <tbody>
            <tr v-for="r in view.rows" :key="r.key">
              <td>{{ r.label }}</td>
              <td class="num">{{ r.sunlit.toFixed(r.digits) }} {{ r.unit }}</td>
              <td class="num">{{ r.naive.toFixed(r.digits) }} {{ r.unit }}</td>
            </tr>
          </tbody>
        </table>
        <p class="note">{{ view.notes[0] }}</p>
        <p class="source">{{ view.source }}</p>
      </section>

      <section class="card" data-testid="perf">
        <h2>Synthetic update cost</h2>
        <p class="note" v-if="store.synthUpdateMs !== null && synthetic">
          <span class="badge">PROJECTED</span> {{ store.synthCount.toLocaleString() }} points, last CPU update {{ store.synthUpdateMs.toFixed(1) }} ms.
        </p>
        <p class="note" v-else>Frame rate: Not measured. Select a synthetic scale to see its update cost.</p>
      </section>
    </div>
  </aside>
</template>

<style scoped>
.rail { position: absolute; top: 12px; left: 12px; width: 280px; max-width: calc(100vw - 24px); z-index: 2; color: #e8eefc; font: 13px system-ui, sans-serif; max-height: calc(100vh - 24px); }
.rail-toggle { background: rgba(14,20,36,.9); color: inherit; border: 1px solid #2b3a5c; border-radius: 6px; padding: 6px 10px; }
.rail-body { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; overflow: auto; max-height: calc(100vh - 80px); }
.card { background: rgba(14,20,36,.88); border: 1px solid #2b3a5c; border-radius: 8px; padding: 10px; }
.card h2 { font-size: 14px; margin: 0 0 6px; }
.row { display: flex; gap: 6px; align-items: center; margin: 3px 0; }
.wrap { flex-wrap: wrap; }
.legend { margin: 6px 0 0; display: flex; gap: 6px; align-items: center; }
.dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.dot.sun { background: #ffd166; }
.dot.eclipse { background: #4a5a78; }
.badge { padding: 1px 6px; border: 1px solid #c9a227; color: #c9a227; border-radius: 3px; font-size: 11px; letter-spacing: .5px; }
.note { margin: 6px 0 0; color: #9fb0c8; font-size: 12px; }
.source { margin: 6px 0 0; color: #6d7d96; font-size: 11px; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th { text-align: left; border-bottom: 1px solid #334; padding: 3px 0; }
td { padding: 3px 0; border-bottom: 1px solid #1a2233; }
td.num, th:not(:first-child) { text-align: right; }
button { margin-right: 6px; margin-top: 4px; }
button.on { border-color: #ffd166; }
@media (max-width: 640px) {
  .rail { top: auto; bottom: 0; left: 0; right: 0; width: auto; max-width: none; }
  .rail-body { max-height: 45vh; }
}
</style>
