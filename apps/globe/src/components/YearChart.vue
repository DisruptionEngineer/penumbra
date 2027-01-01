<script setup>
import { computed, ref } from "vue";
import { useScenario } from "../composables/useScenario.js";
import { capacitySeries } from "../lib/dispatch.js";

const { state, model, scenario } = useScenario();
const hover = ref(null);
const wrap = ref(null);

const W = 1000;
const H = 420;
const M = { l: 58, r: 20, t: 26, b: 42 };
const Y_MAX = 350;
const PW = W - M.l - M.r;
const PH = H - M.t - M.b;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const monthStarts = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

const capacity = computed(() => capacitySeries(model, state.arrayKw));
const demand = computed(() => state.demandGw);
const worst = computed(() => Math.min(...capacity.value));
const worstIndex = computed(() => capacity.value.indexOf(worst.value));
const maxCap = computed(() => Math.max(...capacity.value));

const xs = (i) => M.l + (i / (capacity.value.length - 1)) * PW;
const ys = (v) => M.t + PH - (v / Y_MAX) * PH;

const capacityPath = computed(() =>
  capacity.value.map((v, i) => `${i === 0 ? "M" : "L"}${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(" "),
);
const areaPath = computed(
  () => `${capacityPath.value} L${xs(364).toFixed(1)},${ys(0).toFixed(1)} L${xs(0).toFixed(1)},${ys(0).toFixed(1)} Z`,
);
const demandY = computed(() => ys(demand.value));

/** Contiguous spans where the firm curve is below the demand line. */
const deficitSpans = computed(() => {
  const out = [];
  let start = -1;
  for (let i = 0; i < capacity.value.length; i++) {
    const below = capacity.value[i] < demand.value;
    if (below && start < 0) start = i;
    if ((!below || i === capacity.value.length - 1) && start >= 0) {
      const end = below && i === capacity.value.length - 1 ? i : i - 1;
      out.push([start, end]);
      start = -1;
    }
  }
  return out;
});

function spanArea([a, b]) {
  if (b < a) return "";
  let d = "";
  for (let i = a; i <= b; i++) d += `${i === a ? "M" : "L"}${xs(i).toFixed(1)},${ys(capacity.value[i]).toFixed(1)} `;
  for (let i = b; i >= a; i--) d += `L${xs(i).toFixed(1)},${ys(demand.value).toFixed(1)} `;
  return d + "Z";
}

function monthLabel(i) {
  const date = model.daily.dates[i];
  const d = new Date(date + "T12:00:00Z");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

function formatDate(index) {
  const d = new Date(model.daily.dates[index] + "T12:00:00Z");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function onMove(e) {
  const el = wrap.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  const clamped = Math.max(M.l, Math.min(W - M.r, x));
  const i = Math.round(((clamped - M.l) / PW) * (capacity.value.length - 1));
  hover.value = Math.max(0, Math.min(364, i));
}
</script>

<template>
  <div class="yearchart" ref="wrap" @pointermove="onMove" @pointerleave="hover = null">
    <div class="yc-head">
      <div>
        <span class="yc-kicker">FLEET COMPUTE CAPACITY · 2027</span>
        <span class="yc-note">sun-aware dispatch · zero compute batteries</span>
      </div>
      <div class="yc-legend">
        <span><i class="swatch line"></i>Capacity</span>
        <span><i class="swatch dash"></i>Demand</span>
        <span v-if="deficitSpans.length"><i class="swatch deficit"></i>Deficit</span>
      </div>
    </div>

    <div class="yc-wrap">
      <svg :viewBox="`0 0 ${W} ${H}`" role="img"
        :aria-label="`Simulated 2027 fleet compute capacity at ${state.arrayKw} kW per satellite, from ${worst.toFixed(1)} GW on the worst day to ${maxCap.toFixed(1)} GW at best, against ${demand} GW demand.`">
        <defs>
          <linearGradient id="capfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#b9862e" stop-opacity="0.24" />
            <stop offset="100%" stop-color="#b9862e" stop-opacity="0.015" />
          </linearGradient>
        </defs>

        <!-- grid -->
        <g class="grid">
          <template v-for="t in [0, 100, 200, 300]" :key="t">
            <line :x1="M.l" :x2="W - M.r" :y1="ys(t)" :y2="ys(t)" />
            <text :x="M.l - 12" :y="ys(t) + 4" text-anchor="end">{{ t }}</text>
          </template>
          <template v-for="(m, i) in monthStarts" :key="m">
            <line :x1="xs(m)" :x2="xs(m)" :y1="M.t" :y2="M.t + PH" class="month-tick" />
            <text :x="xs(m)" :y="H - 12" text-anchor="middle" class="month-label">{{ MONTHS[i] }}</text>
          </template>
        </g>

        <!-- capacity area + line -->
        <path :d="areaPath" fill="url(#capfill)" />
        <path :d="capacityPath" fill="none" class="cap-line" />

        <!-- deficits between capacity and demand -->
        <template v-for="(sp, i) in deficitSpans" :key="i">
          <path :d="spanArea(sp)" class="deficit-area" />
        </template>

        <!-- demand line -->
        <line :x1="M.l" :x2="W - M.r" :y1="demandY" :y2="demandY" class="demand-line" />
        <g :transform="`translate(${W - M.r - 4}, ${demandY - 10})`">
          <rect x="-144" y="-17" width="144" height="24" rx="12" class="demand-pill" />
          <text x="-134" y="0" class="demand-label">{{ demand.toFixed(0) }} GW DEMAND</text>
        </g>

        <!-- worst day marker -->
        <g v-if="hover === null">
          <line :x1="xs(worstIndex)" :x2="xs(worstIndex)" :y1="M.t" :y2="M.t + PH" class="worst-line" />
          <circle :cx="xs(worstIndex)" :cy="ys(worst)" r="5" class="worst-dot" />
          <g
            :transform="`translate(${xs(worstIndex) + (worstIndex > 270 ? -12 : 12)}, ${ys(worst) - 10})`"
            :text-anchor="worstIndex > 270 ? 'end' : 'start'"
          >
            <text class="worst-label">WORST DAY · {{ formatDate(worstIndex).toUpperCase() }}</text>
            <text y="18" class="worst-value">{{ worst.toFixed(1) }} GW</text>
          </g>
        </g>

        <!-- hover -->
        <g v-if="hover !== null">
          <line :x1="xs(hover)" :x2="xs(hover)" :y1="M.t" :y2="M.t + PH" class="hover-line" />
          <circle :cx="xs(hover)" :cy="ys(capacity[hover])" r="5.5" class="hover-dot" />
        </g>

        <!-- axis captions -->
        <text :x="M.l" :y="16" class="axis-title">GW</text>
      </svg>

      <div v-if="hover !== null" class="tip" :style="{ left: `${Math.min(82, Math.max(6, (xs(hover) / W) * 100))}%` }">
        <div class="tip-date">{{ formatDate(hover) }}</div>
        <div class="tip-row"><span>Capacity</span><b>{{ capacity[hover].toFixed(1) }} GW</b></div>
        <div class="tip-row"><span>Demand</span><b>{{ demand.toFixed(0) }} GW</b></div>
        <div class="tip-row" :class="{ bad: capacity[hover] < demand }">
          <span>{{ capacity[hover] >= demand ? "Headroom" : "Shortfall" }}</span>
          <b>{{ Math.abs(capacity[hover] - demand).toFixed(1) }} GW</b>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.yearchart { width: 100%; }
.yc-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; margin-bottom: 10px; }
.yc-kicker { display: block; font-family: var(--mono); font-size: 10px; font-weight: 500; letter-spacing: 0.14em; color: var(--ink); }
.yc-note { display: block; margin-top: 5px; font-family: var(--mono); font-size: 10px; letter-spacing: 0.02em; color: var(--muted); }
.yc-legend { display: flex; align-items: center; gap: 16px; font-family: var(--mono); font-size: 10px; color: var(--muted); white-space: nowrap; }
.yc-legend span { display: inline-flex; align-items: center; gap: 6px; }
.swatch { display: inline-block; width: 18px; height: 0; border-top: 2px solid var(--ink); }
.swatch.dash { border-top: 1.5px dashed var(--ember); }
.swatch.deficit { height: 8px; border: 0; background: rgba(190, 76, 42, 0.22); }
.yc-wrap { position: relative; }
svg { width: 100%; height: auto; display: block; overflow: visible; }
.grid line { stroke: rgba(11, 13, 18, 0.1); stroke-width: 1; }
.grid .month-tick { stroke: rgba(11, 13, 18, 0.055); }
.grid text { font-family: var(--mono); font-size: 11px; fill: #777267; letter-spacing: 0.02em; }
.grid .month-label { font-size: 10px; letter-spacing: 0.08em; }
.cap-line { stroke: var(--ink); stroke-width: 2.2; stroke-linejoin: round; }
.demand-line { stroke: var(--ember); stroke-width: 1.6; stroke-dasharray: 7 6; }
.demand-pill { fill: var(--paper); stroke: rgba(190, 76, 42, 0.45); stroke-width: 1; }
.demand-label { font-family: var(--mono); font-size: 10.5px; font-weight: 600; fill: var(--ember); letter-spacing: 0.06em; }
.deficit-area { fill: rgba(190, 76, 42, 0.18); }
.worst-line { stroke: rgba(11, 13, 18, 0.24); stroke-width: 1; stroke-dasharray: 3 4; }
.worst-dot { fill: var(--ink); stroke: var(--paper); stroke-width: 2.5; }
.worst-label { font-family: var(--mono); font-size: 9.5px; fill: #716d63; letter-spacing: 0.09em; }
.worst-value { font-family: var(--mono); font-size: 12px; font-weight: 600; fill: var(--ink); }
.hover-line { stroke: rgba(11, 13, 18, 0.38); stroke-width: 1; }
.hover-dot { fill: var(--ink); stroke: var(--paper); stroke-width: 2.5; }
.axis-title { font-family: var(--mono); font-size: 10px; fill: #777267; letter-spacing: 0.08em; }
.tip {
  position: absolute;
  top: 22px;
  transform: translateX(-50%);
  width: 190px;
  padding: 11px 13px;
  background: var(--ink);
  color: var(--paper);
  border-radius: 3px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  pointer-events: none;
  z-index: 4;
}
.tip-date { font-family: var(--mono); font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: #dcb86d; margin-bottom: 7px; }
.tip-row { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; font-size: 12px; line-height: 1.7; color: #b9b6aa; }
.tip-row b { color: #f7f1e4; font-weight: 600; }
.tip-row.bad b { color: #ff9871; }
@media (max-width: 760px) {
  .yc-head { align-items: flex-start; flex-direction: column; gap: 8px; }
  .yc-legend { gap: 10px; }
  .tip { top: 8px; width: 164px; padding: 8px 10px; }
}
</style>
