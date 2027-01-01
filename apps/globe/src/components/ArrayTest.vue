<script setup>
import { computed } from "vue";
import { useScenario } from "../composables/useScenario.js";

const { state, model, setArray } = useScenario();
const s210 = model.scenarios.find((s) => s.arrayKw === 210);
const s300 = model.scenarios.find((s) => s.arrayKw === 300);
const s400 = model.scenarios.find((s) => s.arrayKw === 400);
const headroom300 = s300.firmComputeGW - 175;
const capped400 = s400.capped250FirmComputeGW ?? s400.firmComputeGW;
const rows = computed(() =>
  model.scenarios.map((s) => {
    const target = s.arrayKw === 400 ? 250 : 175;
    const delta = s.firmComputeGW - target;
    return {
      ...s,
      target,
      delta,
      label: s.arrayKw === 210 ? "The published design" : s.arrayKw === 300 ? "Musk's 300 kW hint" : "The 400 kW hint *",
      verdict: delta >= 0 ? `Clears ${target} GW` : `Misses ${target} GW`,
    };
  }),
);
</script>

<template>
  <section id="question" class="band band--sand">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="kicker"><span>02</span> THE 300 kW TEST</div>
          <h2 class="display">Three arrays.<br /><em>One number</em> that matters.</h2>
        </div>
        <div class="head-copy">
          <p>
            The published Starmind design pairs a <strong>210 kW</strong> solar array with
            <strong>175 kW</strong> of average compute — an 83.3% solar-to-compute yield. Hold
            that yield constant and run all six FCC shells through 2027.
          </p>
          <p>
            At 210 kW, a million-satellite fleet cannot hold the 175 GW shorthand that
            <span class="nowrap">175 kW × 1M</span> implies. At 300 kW it can, with
            {{ headroom300.toFixed(1) }} GW to spare. At 400 kW, a 250 GW firm contract comes into
            reach* — if the compute payload scales with the array.
          </p>
        </div>
      </div>

      <div class="cards" role="group" aria-label="Choose a solar array size">
        <button
          v-for="(row, i) in rows"
          :key="row.arrayKw"
          type="button"
          class="array-card"
          :class="{ on: state.arrayKw === row.arrayKw }"
          :aria-pressed="state.arrayKw === row.arrayKw"
          @click="setArray(row.arrayKw)"
        >
          <div class="card-top">
            <span class="card-index">0{{ i + 1 }} / {{ row.label }}</span>
            <span class="card-pick" aria-hidden="true">{{ state.arrayKw === row.arrayKw ? "●" : "○" }}</span>
          </div>

          <div class="card-array">
            <span class="great">{{ row.arrayKw }}</span><span class="unit">kW</span>
            <span class="card-sub">solar array · per satellite</span>
          </div>

          <div class="card-firm">
            <span class="firm-label">Firm fleet compute</span>
            <span class="firm-value">{{ row.firmComputeGW.toFixed(1) }}<small> GW</small></span>
            <span class="firm-sub">worst day · 2027</span>
          </div>

          <div class="card-meter" aria-hidden="true">
            <div class="meter-track">
              <div class="meter-fill" :style="{ width: `${Math.min(100, (row.firmComputeGW / 350) * 100)}%` }"></div>
              <div
                class="meter-target"
                :style="{ left: `${(row.target / 350) * 100}%` }"
              ></div>
            </div>
            <div class="meter-labels">
              <span>0</span>
              <span :style="{ left: `${(row.target / 350) * 100}%` }" class="target-lab">{{ row.target }} GW target</span>
              <span>350 GW</span>
            </div>
          </div>

          <div class="card-foot">
            <span class="verdict" :class="{ bad: row.delta < 0 }">
              <i></i>{{ row.verdict }}<template v-if="row.delta >= 0"> · +{{ row.delta.toFixed(1) }}</template><template v-else> · {{ row.delta.toFixed(1) }}</template>
            </span>
            <span class="card-avg">{{ row.avgComputeGW.toFixed(1) }} GW <em>avg</em></span>
          </div>
        </button>
      </div>

      <p class="asterisk">
        <span>*</span> The 400 kW row assumes compute scales with solar at the design’s 175:210
        yield. Held to the published <strong>250 kW compute ceiling</strong>, 400 kW is identical
        to 300 kW: <strong>{{ capped400.toFixed(1) }} GW firm</strong>. The extra solar would buy
        thermal and eclipse headroom, not extra compute.
      </p>

      <div class="masscheck">
        <div class="masscheck-title">MASS CHECK <span>/ the other half of the power argument</span></div>
        <div class="masscheck-grid">
          <div>
            <b>1,200 m²</b>
            <p>Solar area for 300 kW at SpaceX’s published 250 W/m² — inside the &lt;1,500 m² envelope it filed with the FCC.</p>
          </div>
          <div>
            <b>~4.0 t</b>
            <p>At SpaceX’s published 75 kW/ton, 300 kW lands on the &lt;4,000 kg envelope. The 75 kW/ton denominator is not defined.</p>
          </div>
          <div>
            <b>1,600 m²</b>
            <p>Solar area for 400 kW at 250 W/m² — outside the same envelope unless cell efficiency rises to ~267 W/m².</p>
          </div>
        </div>
        <p class="masscheck-note">
          Derived arithmetic from SpaceX’s Starmind page and its 16 Sep 2026 FCC letter. A filed
          envelope, not an FCC mass cap. Power is necessary; mass and heat close the rest.
        </p>
      </div>

      <div class="test-notes">
        <div class="note">
          <span class="note-k">What “firm” means</span>
          <p>
            The annual low of the fleet’s sunlit capacity: what it can promise every minute of 2027
            with globally routable work and <em>no compute batteries</em>. It is a planning envelope,
            not an operational SLA.
          </p>
        </div>
        <div class="note">
          <span class="note-k">300 kW of solar ≠ 300 kW of compute</span>
          <p>
            At the design’s 83.3% yield, 300 kW of solar is roughly 250 kW of sustained compute per
            satellite in full sun. The rest of the sunlight budget is margin, thermal load and reality.
          </p>
        </div>
        <div class="note">
          <span class="note-k">The number behind the upgrade</span>
          <p>
            210 → 300 kW moves firm fleet compute from <strong>{{ s210.firmComputeGW.toFixed(1) }}</strong>
            to <strong>{{ s300.firmComputeGW.toFixed(1) }} GW</strong>: a
            +{{ (s300.firmComputeGW - s210.firmComputeGW).toFixed(1) }} GW step. On the same
            scaling assumption, the 300 → 400 kW step adds another
            {{ (s400.firmComputeGW - s300.firmComputeGW).toFixed(1) }} GW.
          </p>
        </div>
      </div>

      <div class="fineprint">
        <span class="sim-chip">SIMULATED</span>
        <span>2027 sun geometry · six FCC shells · circular-orbit model · array yield held at 175 / 210.</span>
        <span class="fineprint-right">Select an array above — the Dispatch Lab below follows.</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.band--sand { background: var(--sand); }
.section-head { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(320px, 0.88fr); gap: clamp(32px, 7vw, 110px); align-items: end; }
.section-head h2 { margin-top: 18px; }
.head-copy { max-width: 500px; padding-bottom: 7px; }
.head-copy p { font-size: clamp(15px, 1.18vw, 17px); line-height: 1.62; color: #363a3f; margin: 0 0 16px; }
.head-copy p:last-child { margin-bottom: 0; }
.head-copy strong { font-weight: 650; color: var(--ink); }
.nowrap { white-space: nowrap; }
.asterisk { margin: 18px 0 0; padding-left: 25px; position: relative; max-width: 980px; font-size: 12px; line-height: 1.6; color: #5e5b52; }
.asterisk > span { position: absolute; left: 0; top: -1px; font-family: var(--serif); font-size: 25px; line-height: 1; color: var(--amber-ink); }
.asterisk strong { color: var(--ink); font-weight: 650; }
.masscheck { margin-top: 24px; padding: 18px 22px 16px; border: 1px solid rgba(11, 13, 18, 0.2); background: rgba(250, 247, 239, 0.36); }
.masscheck-title { font-family: var(--mono); font-size: 9px; font-weight: 500; letter-spacing: 0.13em; text-transform: uppercase; color: var(--ink); }
.masscheck-title span { color: #7b776c; font-weight: 400; }
.masscheck-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; margin-top: 14px; }
.masscheck-grid b { display: block; font-family: var(--serif); font-size: 30px; line-height: 1; font-weight: 400; letter-spacing: -0.015em; color: var(--ink); }
.masscheck-grid p { margin: 7px 0 0; font-size: 11.5px; line-height: 1.55; color: #656158; }
.masscheck-note { margin: 14px 0 0; padding-top: 10px; border-top: 1px solid rgba(11, 13, 18, 0.12); font-family: var(--mono); font-size: 8.5px; line-height: 1.6; letter-spacing: 0.015em; color: #7a766c; }

.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: clamp(48px, 6vw, 76px); }
.array-card {
  position: relative;
  display: flex;
  flex-direction: column;
  text-align: left;
  gap: 0;
  min-height: 388px;
  padding: 22px 24px 20px;
  border: 1px solid rgba(11, 13, 18, 0.16);
  border-radius: 3px;
  background: rgba(248, 245, 236, 0.5);
  color: var(--ink);
  cursor: pointer;
  font-family: inherit;
  transition: background 180ms ease, color 180ms ease, border-color 180ms ease, transform 180ms ease;
}
.array-card:hover { border-color: rgba(11, 13, 18, 0.55); transform: translateY(-2px); }
.array-card:focus-visible { outline: 2px solid var(--ember); outline-offset: 4px; }
.array-card.on { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.card-top { display: flex; justify-content: space-between; align-items: center; gap: 14px; font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.12em; text-transform: uppercase; color: #6e6a60; }
.array-card.on .card-top { color: #bdb6a6; }
.card-pick { font-size: 13px; color: #948d7f; }
.array-card.on .card-pick { color: #ffd47a; }
.card-array { margin-top: 26px; display: flex; align-items: baseline; flex-wrap: wrap; gap: 5px; }
.great { font-family: var(--serif); font-size: clamp(54px, 5vw, 76px); line-height: 0.9; letter-spacing: -0.02em; }
.unit { font-family: var(--serif); font-size: 27px; letter-spacing: -0.01em; }
.card-sub { flex-basis: 100%; font-family: var(--mono); font-size: 10px; letter-spacing: 0.06em; color: #6e6a60; margin-top: 5px; }
.array-card.on .card-sub { color: #a4a093; }
.card-firm { margin-top: 26px; display: flex; flex-direction: column; }
.firm-label { font-family: var(--mono); font-size: 9px; letter-spacing: 0.13em; text-transform: uppercase; color: #6e6a60; }
.array-card.on .firm-label { color: #bdb6a6; }
.firm-value { font-family: var(--sans); font-variation-settings: "wght" 560; font-size: clamp(32px, 3.2vw, 42px); letter-spacing: -0.04em; line-height: 1.15; margin-top: 4px; }
.firm-value small { font-family: var(--mono); font-size: 13px; letter-spacing: 0.03em; font-weight: 500; }
.firm-sub { font-family: var(--mono); font-size: 9.5px; color: #858074; margin-top: 1px; }
.array-card.on .firm-sub { color: #a4a093; }
.card-meter { margin-top: auto; padding-top: 28px; }
.meter-track { position: relative; height: 5px; background: rgba(11, 13, 18, 0.12); overflow: visible; }
.array-card.on .meter-track { background: rgba(244, 238, 226, 0.16); }
.meter-fill { height: 100%; background: var(--amber-ink); transition: width 280ms ease; }
.array-card.on .meter-fill { background: #ffd37a; }
.meter-target { position: absolute; top: -5px; bottom: -5px; width: 1px; background: var(--ember); }
.meter-target::after { content: ""; position: absolute; top: -2px; left: -2.5px; width: 6px; height: 6px; border-radius: 50%; background: var(--ember); }
.array-card.on .meter-target { background: #ff9871; }
.array-card.on .meter-target::after { background: #ff9871; }
.meter-labels { display: flex; justify-content: space-between; position: relative; margin-top: 7px; font-family: var(--mono); font-size: 8.5px; color: #807c71; letter-spacing: 0.03em; }
.array-card.on .meter-labels { color: #9c978b; }
.target-lab { position: absolute; transform: translateX(-50%); white-space: nowrap; }
.card-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-top: 18px; padding-top: 12px; border-top: 1px solid rgba(11, 13, 18, 0.12); }
.array-card.on .card-foot { border-top-color: rgba(244, 238, 226, 0.17); }
.verdict { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.035em; line-height: 1.35; display: flex; gap: 6px; align-items: baseline; }
.verdict i { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #357455; flex: none; }
.verdict.bad i { background: var(--ember); }
.array-card.on .verdict { color: #f3edde; }
.array-card.on .verdict i { background: #8ed1a8; }
.array-card.on .verdict.bad i { background: #ff9871; }
.card-avg { font-family: var(--mono); font-size: 9.5px; color: #777267; white-space: nowrap; text-align: right; }
.card-avg em { font-style: normal; opacity: 0.65; }
.array-card.on .card-avg { color: #b6b0a3; }

.test-notes { display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(24px, 4vw, 64px); margin-top: clamp(46px, 5vw, 66px); padding-top: 26px; border-top: 1px solid rgba(11, 13, 18, 0.16); }
.note-k { display: block; font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.13em; text-transform: uppercase; color: var(--ink); margin-bottom: 9px; }
.note p { margin: 0; font-size: 13.5px; line-height: 1.6; color: #555950; }
.note strong { color: var(--ink); font-weight: 650; }
.note em { font-style: italic; }
.fineprint { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 40px; font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.025em; color: #757166; }
.sim-chip { border: 1px solid rgba(11, 13, 18, 0.36); padding: 2px 6px; border-radius: 2px; color: var(--ink); letter-spacing: 0.08em; }
.fineprint-right { margin-left: auto; }
@media (max-width: 980px) {
  .section-head { grid-template-columns: 1fr; align-items: start; gap: 24px; }
  .cards { grid-template-columns: 1fr; }
  .masscheck-grid { grid-template-columns: 1fr; gap: 15px; }
  .array-card { min-height: 0; }
  .card-meter { margin-top: 26px; }
  .test-notes { grid-template-columns: 1fr; gap: 22px; }
  .fineprint-right { margin-left: 0; flex-basis: 100%; }
}
</style>
