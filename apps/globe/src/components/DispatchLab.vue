<script setup>
import { computed } from "vue";
import YearChart from "./YearChart.vue";
import { useScenario } from "../composables/useScenario.js";

const { state, model, dispatch, setArray, setDemand } = useScenario();

const d = dispatch;
const sliderPct = computed(() => ((state.demandGw - 50) / 200) * 100);
const massLow = computed(() => d.value.computeBatteryMassKt250);
const massHigh = computed(() => d.value.computeBatteryMassKt200);
const loadsLow = computed(() => d.value.computeBatteryLoads250);
const loadsHigh = computed(() => d.value.computeBatteryLoads200);
const worst = computed(() => model.fleet.sunlitMinDate);
const worstFmt = computed(() => {
  const dt = new Date(worst.value + "T12:00:00Z");
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
});
const hasDeficit = computed(() => !d.value.clearsFirm);
const demandLabel = computed(() => state.demandGw.toFixed(0));
const s400 = computed(() => model.scenarios.find((s) => s.arrayKw === 400));
const capped400Firm = computed(
  () => s400.value.capped250FirmComputeGW ?? s400.value.firmComputeGW,
);
const avgGain = computed(() => Math.max(0, d.value.penumbraAvgGW - d.value.pinnedAvgGW));
const worstGain = computed(() => Math.max(0, d.value.penumbraWorstGW - d.value.pinnedWorstGW));
const routingHelps = computed(() => avgGain.value > 0.05);

function onInput(e) {
  setDemand(e.target.value);
}
</script>

<template>
  <section id="lab" class="band band--lab">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="kicker"><span>03</span> DISPATCH LAB</div>
          <h2 class="display">Follow the sun.<br /><em>Leave the battery</em> on the ground.</h2>
        </div>
        <div class="head-copy">
          <p>
            A single satellite can’t promise round-the-clock compute. A million can — if the work
            moves. Set a firm load and compare a fleet where each satellite keeps its own queue
            with one where Penumbra routes each job to a sunlit node.
          </p>
          <p>
            No compute batteries. No magic. Just a deadline-tolerant workload and a
            constellation-wide optical mesh.
          </p>
        </div>
      </div>

      <div class="lab-grid">
        <aside class="controls" aria-label="Scenario controls">
          <div class="control-block">
            <div class="control-kicker">01 / YOUR CONTRACT</div>
            <label class="control-label" for="demand">Constant fleet demand</label>
            <div class="big-demand">
              <span>{{ demandLabel }}</span><small>GW</small>
            </div>
            <input
              id="demand"
              class="slider"
              type="range"
              min="50"
              max="250"
              step="5"
              :value="state.demandGw"
              :style="{ '--slider-pct': `${sliderPct}%` }"
              aria-valuetext="`${state.demandGw} gigawatts`"
              @input="onInput"
            />
            <div class="range-ends"><span>50 GW</span><span>250 GW</span></div>
            <p class="control-hint">Every minute of 2027. One number the fleet has to hit.</p>
          </div>

          <div class="control-block">
            <div class="control-kicker">02 / SOLAR ARRAY</div>
            <div class="array-switch" role="group" aria-label="Solar array per satellite">
              <button
                v-for="s in model.scenarios"
                :key="s.arrayKw"
                type="button"
                :class="{ on: state.arrayKw === s.arrayKw }"
                :aria-pressed="state.arrayKw === s.arrayKw"
                @click="setArray(s.arrayKw)"
              >{{ s.arrayKw }} <small>kW</small></button>
            </div>
            <p class="control-hint">At the published 175:210 compute yield. Full-sun capacity:
              <strong>{{ d.fullSunGW.toFixed(1) }} GW</strong>.
            </p>
            <p v-if="state.arrayKw === 400" class="control-hint control-hint--warn">
              * Assumes compute scales with solar. With the published 250 kW compute ceiling,
              400 kW equals 300 kW at <strong>{{ capped400Firm.toFixed(1) }} GW firm</strong>.
            </p>
          </div>

          <div class="verdict" :class="{ miss: hasDeficit }">
            <div class="verdict-kicker">{{ hasDeficit ? "THE VERDICT / SHORT" : "THE VERDICT / CLEARS" }}</div>
            <div class="verdict-big">
              <template v-if="hasDeficit">
                −{{ d.shortfallGW.toFixed(1) }}<small>GW</small>
              </template>
              <template v-else>
                +{{ d.headroomGW.toFixed(1) }}<small>GW</small>
              </template>
            </div>
            <p class="verdict-copy">
              <template v-if="hasDeficit">
                At {{ state.arrayKw }} kW, the fleet’s worst day cannot hold {{ demandLabel }} GW. The
                mean sunlit fleet is {{ d.avgCapacityGW.toFixed(1) }} GW.
              </template>
              <template v-else>
                At {{ state.arrayKw }} kW, the fleet holds {{ demandLabel }} GW on its worst day —
                {{ worstFmt }} — with {{ d.headroomGW.toFixed(1) }} GW of firm headroom to spare.
              </template>
            </p>
          </div>
        </aside>

        <div class="chart-col">
          <YearChart />
          <div class="chart-foot">
            <p>
              <span class="sim-chip">SIMULATED</span>
              Firm capacity is the annual low of the {{ state.arrayKw }} kW fleet’s sunlit compute
              capacity. The worst day is <strong>{{ worstFmt }}</strong>, when {{ model.fleet.sunlitMinPct.toFixed(2) }}%
              of the fleet is in sunlight.
            </p>
            <span class="chart-foot-r">Hover the curve for any day.</span>
          </div>
        </div>
      </div>

      <div class="ledger">
        <article class="ledger-card ledger-card--penumbra">
          <div class="ledger-kicker"><i class="ledger-dot"></i>PENUMBRA / SUN-AWARE</div>
          <div class="ledger-stat">
            {{ d.penumbraWorstGW.toFixed(1) }}<small>GW</small>
          </div>
          <div class="ledger-sub">served on the worst day</div>
          <dl class="ledger-list">
            <div><dt>Annual average served</dt><dd>{{ d.penumbraAvgGW.toFixed(1) }} GW</dd></div>
            <div><dt>Worst-day shortfall</dt><dd :class="{ bad: d.penumbraWorstShortfallGW > 0 }">{{ d.penumbraWorstShortfallGW.toFixed(1) }} GW</dd></div>
            <div><dt>Compute batteries</dt><dd>0 t</dd></div>
          </dl>
          <p class="ledger-note">Work is pooled across all one million satellites and placed only on sunlit nodes.</p>
        </article>

        <article class="ledger-card">
          <div class="ledger-kicker"><i class="ledger-dot ledger-dot--pinned"></i>PINNED TO ORBIT</div>
          <div class="ledger-stat">
            {{ d.pinnedWorstGW.toFixed(1) }}<small>GW</small>
          </div>
          <div class="ledger-sub">served on the worst day</div>
          <dl class="ledger-list">
            <div><dt>Annual average served</dt><dd>{{ d.pinnedAvgGW.toFixed(1) }} GW</dd></div>
            <div><dt>Average shortfall</dt><dd :class="{ bad: d.pinnedAvgShortfallGW > 0 }">{{ d.pinnedAvgShortfallGW.toFixed(1) }} GW</dd></div>
            <div><dt>Compute batteries</dt><dd>0 t</dd></div>
          </dl>
          <p class="ledger-note">Every satellite keeps an equal slice of the load and can only run when its own orbit is sunlit.</p>
        </article>

        <article class="ledger-card ledger-card--battery">
          <div class="ledger-kicker"><i class="ledger-dot ledger-dot--battery"></i>PINNED + BATTERIES / ILLUSTRATION</div>
          <template v-if="d.batteryFeasible">
            <div class="ledger-stat ledger-stat--small">
              {{ massLow.toFixed(0) }}–{{ massHigh.toFixed(0) }}<small>kt</small>
            </div>
            <div class="ledger-sub">of compute batteries</div>
            <dl class="ledger-list">
              <div><dt>Starship-class payloads</dt><dd>{{ loadsLow.toLocaleString() }}–{{ loadsHigh.toLocaleString() }}</dd></div>
              <div><dt>Pack assumption</dt><dd>200–250 Wh/kg</dd></div>
              <div><dt>Depth of discharge</dt><dd>{{ (model.battery.dodUsable * 100).toFixed(0) }}% usable</dd></div>
              <div><dt>Usable / nameplate energy</dt><dd>{{ model.battery.usableGwh }} / {{ model.battery.nameplateGwh }} GWh</dd></div>
            </dl>
            <p class="ledger-note">To hold each satellite’s share through its own worst eclipse. Pack only; no bus, radiator, thermal or aging margin.</p>
          </template>
          <template v-else>
            <div class="ledger-stat ledger-stat--small ledger-stat--bad">Not<br />feasible</div>
            <div class="ledger-sub">no battery fixes a sunlight deficit</div>
            <dl class="ledger-list">
              <div><dt>Mean sunlit capacity</dt><dd>{{ d.avgCapacityGW.toFixed(1) }} GW</dd></div>
              <div><dt>Demand</dt><dd>{{ demandLabel }} GW</dd></div>
              <div><dt>Battery arithmetic</dt><dd>—</dd></div>
            </dl>
            <p class="ledger-note">
              At {{ state.arrayKw }} kW, the fleet averages less compute than {{ demandLabel }} GW. Storage
              cannot manufacture sunlight; only more solar or less demand closes this.
            </p>
          </template>
        </article>
      </div>

      <div class="lab-caption">
        <span>IN SHORT</span>
        <p v-if="routingHelps">
          At {{ state.arrayKw }} kW and {{ demandLabel }} GW, sun-aware routing adds
          <strong>{{ avgGain.toFixed(1) }} GW of average served demand</strong> and
          <strong>{{ worstGain.toFixed(1) }} GW on the worst day</strong> versus pinning work to orbits —
          with no grams of compute battery.
          <template v-if="!d.clearsFirm">
            Even with routing, {{ demandLabel }} GW is above the worst-day ceiling; the fleet falls
            {{ d.shortfallGW.toFixed(1) }} GW short on {{ worstFmt }}.
          </template>
          <template v-if="d.batteryFeasible">
            The pinned alternative’s pack bill is {{ massLow.toFixed(0) }}–{{ massHigh.toFixed(0) }} kt,
            about {{ loadsLow.toLocaleString() }}–{{ loadsHigh.toLocaleString() }} Starship-class payloads at 100 t.
          </template>
        </p>
        <p v-else>
          At {{ state.arrayKw }} kW and {{ demandLabel }} GW, demand is above the fleet’s sunlit
          capacity. Routing cannot create sunlight: the mean sunlit fleet is
          {{ d.avgCapacityGW.toFixed(1) }} GW and the worst day is {{ d.firmCapacityGW.toFixed(1) }} GW.
          Lower the load or add solar.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.band--lab { background: var(--paper); }
.section-head { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(320px, 0.88fr); gap: clamp(32px, 7vw, 110px); align-items: end; margin-bottom: clamp(42px, 5vw, 68px); }
.section-head h2 { margin-top: 18px; }
.head-copy { max-width: 500px; padding-bottom: 7px; }
.head-copy p { font-size: clamp(15px, 1.18vw, 17px); line-height: 1.62; color: #363a3f; margin: 0 0 16px; }
.head-copy p:last-child { margin-bottom: 0; }
.head-copy strong { color: var(--ink); }

.lab-grid { display: grid; grid-template-columns: minmax(285px, 0.76fr) minmax(0, 1.8fr); gap: clamp(30px, 5vw, 72px); align-items: start; }
.controls { display: flex; flex-direction: column; gap: 0; border-top: 1px solid rgba(11, 13, 18, 0.24); }
.control-block { padding: 20px 0 22px; border-bottom: 1px solid rgba(11, 13, 18, 0.18); }
.control-kicker { font-family: var(--mono); font-size: 9.5px; font-weight: 500; letter-spacing: 0.13em; color: #6b675d; margin-bottom: 12px; }
.control-label { display: block; font-family: var(--mono); font-size: 10.5px; letter-spacing: 0.04em; color: #444842; margin-bottom: 5px; }
.big-demand { display: flex; align-items: baseline; gap: 8px; font-family: var(--serif); font-size: 72px; line-height: 0.95; letter-spacing: -0.025em; color: var(--ink); }
.big-demand small { font-family: var(--mono); font-size: 15px; letter-spacing: 0.04em; font-weight: 500; }
.slider { --slider-pct: 62.5%; appearance: none; -webkit-appearance: none; width: 100%; height: 26px; margin: 17px 0 5px; background: transparent; cursor: pointer; }
.slider::-webkit-slider-runnable-track { height: 3px; background: linear-gradient(90deg, var(--ink) 0 var(--slider-pct), rgba(11, 13, 18, 0.18) var(--slider-pct) 100%); }
.slider::-webkit-slider-thumb { appearance: none; -webkit-appearance: none; width: 19px; height: 19px; border-radius: 50%; background: var(--paper); border: 5px solid var(--ink); margin-top: -8px; box-shadow: 0 0 0 2px var(--paper); }
.slider::-moz-range-track { height: 3px; background: rgba(11, 13, 18, 0.18); }
.slider::-moz-range-progress { height: 3px; background: var(--ink); }
.slider::-moz-range-thumb { width: 13px; height: 13px; border-radius: 50%; background: var(--paper); border: 4px solid var(--ink); }
.slider:focus-visible { outline: 2px solid var(--ember); outline-offset: 4px; }
.range-ends { display: flex; justify-content: space-between; font-family: var(--mono); font-size: 9px; color: #817d72; letter-spacing: 0.04em; }
.control-hint { font-size: 12px; line-height: 1.55; color: #65685f; margin: 13px 0 0; }
.control-hint strong { color: var(--ink); font-weight: 650; }
.control-hint--warn { color: var(--ember); }
.control-hint--warn strong { color: var(--ember); }
.array-switch { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid rgba(11, 13, 18, 0.28); border-radius: 2px; }
.array-switch button { appearance: none; background: transparent; border: 0; border-right: 1px solid rgba(11, 13, 18, 0.2); padding: 11px 8px; font: 500 15px/1 var(--mono); color: #555950; cursor: pointer; transition: background 140ms, color 140ms; }
.array-switch button:last-child { border-right: 0; }
.array-switch button small { font-size: 9px; font-weight: 400; opacity: 0.7; }
.array-switch button:hover { background: rgba(11, 13, 18, 0.06); }
.array-switch button.on { background: var(--ink); color: var(--paper); }
.array-switch button:focus-visible { outline: 2px solid var(--ember); outline-offset: 3px; z-index: 1; }
.verdict { margin-top: 25px; padding: 20px 22px 22px; background: var(--ink); color: var(--paper); border-radius: 3px; }
.verdict.miss { background: #4b2017; }
.verdict-kicker { font-family: var(--mono); font-size: 9px; letter-spacing: 0.13em; color: #d3b777; }
.verdict.miss .verdict-kicker { color: #ffb897; }
.verdict-big { font-family: var(--serif); font-size: clamp(48px, 5vw, 64px); line-height: 0.95; letter-spacing: -0.02em; margin: 12px 0 13px; color: #ffd47a; }
.verdict.miss .verdict-big { color: #ffb897; }
.verdict-big small { font-family: var(--mono); font-size: 14px; margin-left: 7px; letter-spacing: 0.03em; font-weight: 500; }
.verdict-copy { font-size: 12.5px; line-height: 1.58; color: #e4dece; margin: 0; }
.verdict.miss .verdict-copy { color: #f0dbd1; }

.chart-col { min-width: 0; }
.chart-foot { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-top: 14px; padding-top: 14px; border-top: 1px solid rgba(11, 13, 18, 0.14); }
.chart-foot p { margin: 0; max-width: 640px; font-size: 11px; line-height: 1.6; color: #6e6b62; }
.chart-foot strong { color: var(--ink); font-weight: 600; }
.chart-foot-r { flex: none; font-family: var(--mono); font-size: 9px; color: #817d72; white-space: nowrap; }

.ledger { display: grid; grid-template-columns: 1.08fr 1fr 1.05fr; gap: 0; margin-top: clamp(50px, 6vw, 82px); border: 1px solid rgba(11, 13, 18, 0.2); }
.ledger-card { position: relative; padding: 24px 26px 25px; border-right: 1px solid rgba(11, 13, 18, 0.2); display: flex; flex-direction: column; min-height: 345px; }
.ledger-card:last-child { border-right: 0; }
.ledger-card--penumbra { background: #171c24; color: var(--paper); border-right-color: #171c24; }
.ledger-kicker { display: flex; align-items: center; gap: 8px; font-family: var(--mono); font-size: 9px; letter-spacing: 0.12em; color: #5c5f58; }
.ledger-card--penumbra .ledger-kicker { color: #d6c390; }
.ledger-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: var(--ink); }
.ledger-card--penumbra .ledger-dot { background: #ffd37a; box-shadow: 0 0 9px rgba(255, 211, 122, 0.8); }
.ledger-dot--pinned { background: #3f4b5d; }
.ledger-dot--battery { background: var(--ember); }
.ledger-stat { font-family: var(--sans); font-variation-settings: "wght" 520; font-size: clamp(38px, 4vw, 55px); letter-spacing: -0.055em; line-height: 1.05; margin-top: 23px; white-space: nowrap; }
.ledger-stat small { font-family: var(--mono); font-size: 12px; font-weight: 500; letter-spacing: 0.02em; margin-left: 4px; }
.ledger-stat--small { font-family: var(--serif); font-size: clamp(42px, 4.3vw, 58px); letter-spacing: -0.02em; }
.ledger-stat--bad { color: var(--ember); font-size: 46px; line-height: 0.9; }
.ledger-sub { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.04em; color: #767267; margin-top: 5px; }
.ledger-card--penumbra .ledger-sub { color: #ada696; }
.ledger-card--penumbra .ledger-stat { color: #ffd47a; }
.ledger-list { margin: 25px 0 0; padding: 0; border-top: 1px solid rgba(11, 13, 18, 0.15); }
.ledger-card--penumbra .ledger-list { border-top-color: rgba(244, 238, 226, 0.17); }
.ledger-list > div { display: flex; justify-content: space-between; gap: 16px; padding: 7px 0; border-bottom: 1px solid rgba(11, 13, 18, 0.1); font-size: 11.5px; }
.ledger-card--penumbra .ledger-list > div { border-bottom-color: rgba(244, 238, 226, 0.11); }
.ledger-list dt { color: #6d6a61; }
.ledger-card--penumbra .ledger-list dt { color: #a8a294; }
.ledger-list dd { margin: 0; font-family: var(--mono); font-size: 10.5px; text-align: right; color: var(--ink); }
.ledger-card--penumbra .ledger-list dd { color: #f4edde; }
.ledger-list dd.bad { color: var(--ember); }
.ledger-card--penumbra .ledger-list dd.bad { color: #ff9871; }
.ledger-note { margin: auto 0 0; padding-top: 19px; font-size: 11.5px; line-height: 1.55; color: #77736a; }
.ledger-card--penumbra .ledger-note { color: #aaa396; }

.lab-caption { display: flex; align-items: flex-start; gap: 26px; margin-top: 30px; padding-top: 22px; border-top: 1px solid rgba(11, 13, 18, 0.15); }
.lab-caption > span { font-family: var(--serif); font-size: 28px; font-style: italic; line-height: 1; color: var(--amber-ink); }
.lab-caption p { max-width: 880px; margin: 0; font-size: 14px; line-height: 1.64; color: #4c5049; }
.lab-caption strong { color: var(--ink); font-weight: 650; }
@media (max-width: 1080px) {
  .lab-grid { grid-template-columns: 1fr; }
  .controls { max-width: 540px; }
  .ledger { grid-template-columns: 1fr; }
  .ledger-card { border-right: 0; border-bottom: 1px solid rgba(11, 13, 18, 0.2); min-height: 0; }
  .ledger-card:last-child { border-bottom: 0; }
  .section-head { grid-template-columns: 1fr; align-items: start; gap: 24px; }
  .chart-foot-r { display: none; }
}
@media (max-width: 640px) {
  .big-demand { font-size: 58px; }
  .chart-foot { flex-direction: column; gap: 8px; }
  .lab-caption { flex-direction: column; gap: 6px; }
  .ledger-card { padding: 20px; }
}
</style>
