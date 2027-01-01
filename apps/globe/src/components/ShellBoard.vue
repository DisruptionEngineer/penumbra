<script setup>
import { computed } from "vue";
import { useScenario } from "../composables/useScenario.js";

const { model } = useScenario();

const groups = computed(() => {
  const mid = model.shells.filter((s) => s.kind === "mid");
  const sso = model.shells.filter((s) => s.kind === "sso");
  const weighted = (arr) => arr.reduce((a, s) => a + s.sunlitMeanPct * s.count, 0) / arr.reduce((a, s) => a + s.count, 0);
  return {
    midCount: mid.reduce((a, s) => a + s.count, 0),
    ssoCount: sso.reduce((a, s) => a + s.count, 0),
    midMean: weighted(mid),
    ssoMean: weighted(sso),
  };
});

const bestDay = computed(() => {
  const d = new Date(model.fleet.sunlitMaxDate + "T12:00:00Z");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
});
const worstDay = computed(() => {
  const d = new Date(model.fleet.sunlitMinDate + "T12:00:00Z");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
});
</script>

<template>
  <section id="orbit" class="band band--orbit">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="kicker"><span>01</span> THE ORBIT IS THE POWER SUPPLY</div>
          <h2 class="display">A million satellites<br />don’t get <em>a million suns.</em></h2>
        </div>
        <div class="head-copy">
          <p>
            A satellite can only use the sunlight it actually sees. At 700 km, a 30° orbit spends about
            a third of every 99-minute lap in Earth’s shadow. A dawn-dusk sun-synchronous orbit stays
            lit for almost the whole year.
          </p>
          <p>
            The FCC’s six Starmind shells sit on both sides of that line. We allocate the
            authorized million roughly half-and-half, then compute the sun every shell actually gets
            across 2027.
          </p>
        </div>
      </div>

      <div class="dual">
        <div class="dual-card dual-card--mid">
          <div class="dual-kicker">30° SHELLS / ALL LONGITUDES</div>
          <div class="dual-pct">{{ groups.midMean.toFixed(1) }}<small>%</small></div>
          <div class="dual-sub">mean sunlight · {{ groups.midCount.toLocaleString() }} satellites</div>
          <p>Three shells. Nodes spread across every longitude. About one orbit in three is dark.</p>
          <div class="dual-meter"><span :style="{ width: `${groups.midMean}%` }"></span></div>
        </div>
        <div class="dual-card dual-card--sso">
          <div class="dual-kicker">SUN-SYNCHRONOUS / DAWN–DUSK</div>
          <div class="dual-pct">{{ groups.ssoMean.toFixed(1) }}<small>%</small></div>
          <div class="dual-sub">mean sunlight · {{ groups.ssoCount.toLocaleString() }} satellites</div>
          <p>Three shells. Planes hold near-terminator local time. The shadow is a rounding error.</p>
          <div class="dual-meter"><span :style="{ width: `${groups.ssoMean}%` }"></span></div>
        </div>
      </div>

      <div class="shell-table-wrap">
        <div class="table-head">
          <span>FCC SHELLS</span>
          <span>ORBIT TYPE · SUNLIT SHARE, 2027</span>
          <span class="table-head-r">MEAN · MIN–MAX</span>
        </div>
        <div class="shell-rows">
          <div v-for="s in model.shells" :key="s.id" class="shell-row">
            <div class="shell-id">{{ s.id.slice(1) }}</div>
            <div class="shell-ident">
              <div class="shell-name">{{ s.altLabel }}</div>
              <div class="shell-meta">{{ s.incLabel }} <span class="dotsep">·</span> {{ s.kind === "mid" ? "all longitudes" : "dawn–dusk SSO" }} <span class="dotsep">·</span> {{ s.planesLabel }}</div>
            </div>
            <div class="shell-count">{{ s.count.toLocaleString() }}<span> sats</span></div>
            <div class="shell-bar" :class="s.kind">
              <div class="shell-track">
                <div class="shell-range" :style="{ left: `${s.sunlitMinPct}%`, width: `${s.sunlitMaxPct - s.sunlitMinPct}%` }"></div>
                <div class="shell-fill" :style="{ width: `${s.sunlitMeanPct}%` }"></div>
                <div class="shell-mean" :style="{ left: `${s.sunlitMeanPct}%` }"></div>
              </div>
            </div>
            <div class="shell-pct" :class="s.kind">{{ s.sunlitMeanPct.toFixed(1) }}<small>%</small></div>
            <div class="shell-range-text">{{ s.sunlitMinPct.toFixed(1) }}–{{ s.sunlitMaxPct.toFixed(1) }}%</div>
          </div>
        </div>
        <div class="table-foot">
          <span><i class="key key--mean"></i> mean sunlit</span>
          <span><i class="key key--range"></i> annual range</span>
          <span class="table-foot-r">* Shell 04 listed at 97.2° in the order; modelled at 98.263° sun-synchronous. See sensitivity.</span>
        </div>
      </div>

      <div class="fleet-note">
        <div class="fleet-note-big">
          <span>{{ model.fleet.sunlitMeanPct.toFixed(1) }}%</span>
          <small>fleet mean sunlit</small>
        </div>
        <div class="fleet-note-copy">
          <p>
            Here is the counter-intuitive bit: the fleet’s <strong>aggregate</strong> sunlight is almost flat.
            Because 30° nodes sit at every longitude and the sun-synchronous planes hold
            dawn–dusk local time, the terminator moves work around the constellation without
            changing the total much.
            The fleet is sunlit <strong>{{ model.fleet.sunlitMinPct.toFixed(1) }}%</strong> on its worst day
            ({{ worstDay }}) and <strong>{{ model.fleet.sunlitMaxPct.toFixed(1) }}%</strong> at its best
            ({{ bestDay }}). The shadow is a routing problem — not a battery problem.
          </p>
        </div>
      </div>

      <div class="fineprint">
        <span class="sim-chip">SIMULATED</span>
        <span>Annual sunlit share · 2027 · circular orbits at shell mid-altitude · cylindrical Earth shadow.</span>
        <span class="fineprint-r">Counts: 1,000,000 authorized · per-shell allocation from Pallotta (2026).</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.band--orbit { background: var(--paper); }
.section-head { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(320px, 0.88fr); gap: clamp(32px, 7vw, 110px); align-items: end; }
.section-head h2 { margin-top: 18px; }
.head-copy { max-width: 500px; padding-bottom: 7px; }
.head-copy p { font-size: clamp(15px, 1.18vw, 17px); line-height: 1.62; color: #363a3f; margin: 0 0 16px; }
.head-copy p:last-child { margin-bottom: 0; }
.dual { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: clamp(44px, 5vw, 66px); }
.dual-card { position: relative; overflow: hidden; padding: 26px 28px 24px; border: 1px solid rgba(11, 13, 18, 0.16); border-radius: 3px; }
.dual-card--mid { background: #ede4d1; }
.dual-card--sso { background: #111822; color: var(--paper); border-color: #111822; }
.dual-kicker { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.13em; color: #6d675b; }
.dual-card--sso .dual-kicker { color: #d1bf92; }
.dual-pct { font-family: var(--serif); font-size: clamp(60px, 6.4vw, 88px); line-height: 0.95; letter-spacing: -0.02em; margin-top: 15px; color: var(--amber-ink); }
.dual-card--sso .dual-pct { color: #ffd47a; }
.dual-pct small { font-family: var(--mono); font-size: 16px; font-weight: 500; margin-left: 4px; }
.dual-sub { font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.04em; color: #777064; margin-top: 5px; }
.dual-card--sso .dual-sub { color: #a9a293; }
.dual-card p { max-width: 390px; margin: 20px 0 0; font-size: 13.5px; line-height: 1.55; color: #535246; }
.dual-card--sso p { color: #b9b3a3; }
.dual-meter { height: 3px; margin-top: 20px; background: rgba(11, 13, 18, 0.13); }
.dual-card--sso .dual-meter { background: rgba(244, 238, 226, 0.15); }
.dual-meter span { display: block; height: 100%; background: var(--amber-ink); }
.dual-card--sso .dual-meter span { background: #ffd47a; }

.shell-table-wrap { margin-top: clamp(52px, 6vw, 76px); }
.table-head { display: flex; justify-content: space-between; align-items: center; font-family: var(--mono); font-size: 9px; letter-spacing: 0.13em; color: #6e6a60; padding-bottom: 11px; border-bottom: 1px solid var(--ink); }
.table-head-r { text-align: right; }
.shell-rows { border-bottom: 1px solid rgba(11, 13, 18, 0.26); }
.shell-row { display: grid; grid-template-columns: 34px minmax(252px, 1.3fr) 100px minmax(150px, 1.2fr) 82px 92px; gap: 18px; align-items: center; padding: 15px 0; border-bottom: 1px solid rgba(11, 13, 18, 0.11); }
.shell-row:last-child { border-bottom: 0; }
.shell-id { font-family: var(--mono); font-size: 10px; color: #8c877b; }
.shell-name { font-family: var(--mono); font-size: 12px; color: var(--ink); letter-spacing: 0.01em; }
.shell-meta { font-family: var(--mono); font-size: 9px; color: #777267; margin-top: 3px; line-height: 1.4; }
.dotsep { opacity: 0.45; }
.shell-count { font-family: var(--mono); font-size: 12px; text-align: right; color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.shell-count span { font-size: 9px; color: #777267; }
.shell-track { position: relative; height: 14px; background: rgba(11, 13, 18, 0.07); }
.shell-fill { position: absolute; top: 0; bottom: 0; left: 0; background: #c89238; opacity: 0.42; }
.shell-bar.sso .shell-fill { background: #6f94b7; opacity: 0.38; }
.shell-range { position: absolute; top: 5px; bottom: 5px; background: #9e7b3d; opacity: 0.85; }
.shell-bar.sso .shell-range { background: #4c7097; }
.shell-mean { position: absolute; top: -3px; bottom: -3px; width: 1.5px; background: var(--ink); }
.shell-pct { font-family: var(--sans); font-variation-settings: "wght" 560; font-size: 23px; letter-spacing: -0.035em; text-align: right; color: #8c5e16; font-variant-numeric: tabular-nums; white-space: nowrap; }
.shell-pct.sso { color: #2b5372; }
.shell-pct small { font-family: var(--mono); font-size: 10px; margin-left: 2px; letter-spacing: 0; }
.shell-range-text { font-family: var(--mono); font-size: 9.5px; text-align: right; color: #777267; font-variant-numeric: tabular-nums; }
.table-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-top: 13px; font-family: var(--mono); font-size: 9px; color: #777267; letter-spacing: 0.02em; }
.table-foot-r { margin-left: auto; }
.key { display: inline-block; inline-size: 15px; block-size: 7px; margin-right: 6px; vertical-align: 0; }
.key--mean { border-left: 1.5px solid var(--ink); border-right: 1px solid transparent; background: none; width: 1px; }
.key--range { background: #c89238; opacity: 0.65; }
.fleet-note { display: grid; grid-template-columns: minmax(200px, 0.8fr) minmax(0, 1.8fr); gap: clamp(28px, 5vw, 80px); align-items: center; margin-top: clamp(44px, 5vw, 64px); padding-top: 28px; border-top: 1px solid rgba(11, 13, 18, 0.2); }
.fleet-note-big span { display: block; font-family: var(--serif); font-size: clamp(60px, 7vw, 94px); line-height: 0.9; color: var(--ink); letter-spacing: -0.02em; }
.fleet-note-big small { display: block; margin-top: 10px; font-family: var(--mono); font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: #777267; }
.fleet-note-copy p { margin: 0; font-size: clamp(15px, 1.2vw, 17px); line-height: 1.66; color: #444841; max-width: 760px; }
.fleet-note-copy strong { color: var(--ink); font-weight: 650; }
.fineprint { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 36px; font-family: var(--mono); font-size: 9.5px; letter-spacing: 0.025em; color: #757166; }
.sim-chip { border: 1px solid rgba(11, 13, 18, 0.36); padding: 2px 6px; border-radius: 2px; color: var(--ink); letter-spacing: 0.08em; }
.fineprint-r { margin-left: auto; }
@media (max-width: 1000px) {
  .section-head { grid-template-columns: 1fr; gap: 24px; align-items: start; }
  .shell-row { grid-template-columns: 28px minmax(0, 1.5fr) 85px 72px; gap: 10px 12px; }
  .shell-bar { grid-column: 2 / span 3; grid-row: 2; }
  .shell-range-text { display: none; }
  .shell-count { grid-column: 3; }
  .shell-pct { grid-column: 4; }
  .shell-ident { grid-column: 2; }
  .table-head { display: none; }
  .fleet-note { grid-template-columns: 1fr; gap: 20px; }
  .fineprint-r { margin-left: 0; flex-basis: 100%; }
}
@media (max-width: 720px) {
  .dual { grid-template-columns: 1fr; }
  .shell-row { grid-template-columns: 22px minmax(0, 1fr) 70px; }
  .shell-count { display: none; }
  .shell-pct { grid-column: 3; }
  .shell-bar { grid-column: 2 / span 2; }
  .shell-ident { grid-column: 2; }
}
</style>
