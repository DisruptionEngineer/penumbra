<script setup>
import { computed } from "vue";
import OrbitGlobe from "./components/OrbitGlobe.vue";
import ShellBoard from "./components/ShellBoard.vue";
import ArrayTest from "./components/ArrayTest.vue";
import DispatchLab from "./components/DispatchLab.vue";
import { useScenario } from "./composables/useScenario.js";

const { model } = useScenario();
const s210 = model.scenarios.find((s) => s.arrayKw === 210);
const s300 = model.scenarios.find((s) => s.arrayKw === 300);
const s400 = model.scenarios.find((s) => s.arrayKw === 400);

const headroom = computed(() => s300.firmComputeGW - 175);
const batteryRange = computed(
  () => `${Math.round(model.battery.massAt250Kt)}–${Math.round(model.battery.massAt200Kt)} kt`,
);
const batteryLoadsRange = computed(
  () => `${model.battery.starshipLoadsAt250.toLocaleString()}–${model.battery.starshipLoadsAt200.toLocaleString()}`,
);
</script>

<template>
  <div id="top" class="site">
    <!-- ============================================================ HERO -->
    <section class="hero">
      <div class="hero-globe">
        <OrbitGlobe />
      </div>
      <div class="hero-wash" aria-hidden="true"></div>

      <header class="topbar">
        <a class="brand" href="#top" aria-label="Penumbra home">
          <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" stroke-width="1.25" />
            <path d="M16 2.5a13.5 13.5 0 0 1 0 27 10.5 13.5 0 0 0 0-27Z" fill="currentColor" />
            <circle cx="24.5" cy="8" r="1.7" fill="#ffd37a" stroke="none" />
          </svg>
          <span class="brand-word">PENUMBRA</span>
          <span class="brand-tag">ORBITAL POWER BRIEF</span>
        </a>
        <nav class="nav" aria-label="Sections">
          <a href="#orbit">01 Orbit</a>
          <a href="#question">02 300 kW</a>
          <a href="#lab">03 Dispatch</a>
          <a href="#method">04 Method</a>
        </nav>
        <a class="nav-cta" href="#lab">Run the fleet <span aria-hidden="true">↓</span></a>
      </header>

      <div class="hero-inner">
        <div class="hero-kicker">
          <span class="hero-kicker-line" aria-hidden="true"></span>
          <span>ORBITAL POWER BRIEF · 001</span>
          <span class="hero-kicker-date">31 DEC 2026</span>
        </div>

        <h1 class="hero-title">
          The 300 kW upgrade<br />
          is a <em>scheduling</em><br />
          problem.
        </h1>

        <p class="hero-lede">
          SpaceX has FCC authority for up to 1,000,000 Starmind satellites in six orbital shells.
          We modeled the sunlight those shells actually get in 2027. At 210 kW of solar each,
          a 175 GW fleet cannot hold its promise. At 300 kW, it can — if the compute follows
          the sun.
        </p>

        <div class="hero-actions">
          <a class="btn btn--primary" href="#lab">Open the dispatch lab <span aria-hidden="true">↓</span></a>
          <a class="btn btn--ghost" href="#method">Read the assumptions <span aria-hidden="true">↗</span></a>
        </div>

        <blockquote class="hero-quote">
          <p>
            “We will probably move that up to ~300kW of solar per satellite, maybe 400kW,
            for reasons that will become obvious in a few weeks”.
          </p>
          <footer>
            <span>Elon Musk</span>
            <span class="q-sep">/</span>
            <span>30 Dec 2026</span>
            <span class="q-sep">/</span>
            <a href="https://x.com/elonmusk/status/2138277535976931511" target="_blank" rel="noreferrer">the post ↗</a>
          </footer>
        </blockquote>
      </div>

      <div class="hero-scroll" aria-hidden="true">
        <span>01</span>
        <i></i>
        <span>THE ORBIT IS THE POWER SUPPLY</span>
      </div>
    </section>

    <!-- ======================================================== STAT BAND -->
    <section class="statband" aria-label="The brief in four numbers">
      <div class="container">
        <div class="statband-kicker">
          <span>THE BRIEF IN FOUR NUMBERS</span>
          <span class="statband-right"><span class="sim-chip sim-chip--ink">SIMULATED</span> 2027 orbit year · all six FCC shells</span>
        </div>
        <div class="stat-grid">
          <div class="stat">
            <div class="stat-val">{{ model.fleet.sunlitMeanPct.toFixed(1) }}<small>%</small></div>
            <div class="stat-label">Fleet sunlit · 2027 mean</div>
            <div class="stat-detail">worst day {{ model.fleet.sunlitMinPct.toFixed(1) }}% · best {{ model.fleet.sunlitMaxPct.toFixed(1) }}%</div>
          </div>
          <div class="stat">
            <div class="stat-val">{{ s300.firmComputeGW.toFixed(1) }}<small>GW</small></div>
            <div class="stat-label">Firm compute · 300 kW/sat</div>
            <div class="stat-detail">{{ s300.avgComputeGW.toFixed(1) }} GW annual average</div>
          </div>
          <div class="stat">
            <div class="stat-val">+{{ headroom.toFixed(1) }}<small>GW</small></div>
            <div class="stat-label">Firm headroom over 175 GW</div>
            <div class="stat-detail">sun-aware dispatch · zero compute batteries</div>
          </div>
          <div class="stat">
            <div class="stat-val">{{ batteryRange }}</div>
            <div class="stat-label">Battery bill if pinned to orbit</div>
            <div class="stat-detail">≈ {{ batteryLoadsRange }} Starship payloads at 100 t</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================== 01 ORBIT -->
    <ShellBoard />

    <!-- ======================================================== 02 300 kW -->
    <ArrayTest />

    <!-- ======================================================= 03 DISPATCH -->
    <DispatchLab />

    <!-- ======================================================= 04 METHOD -->
    <section id="method" class="band band--dark">
      <div class="container">
        <div class="section-head section-head--dark">
          <div>
            <div class="kicker kicker--dark"><span>04</span> THE DISPATCH RULE</div>
            <h2 class="display">Treat the sun<br />as <em>the scheduler.</em></h2>
          </div>
          <div class="head-copy head-copy--dark">
            <p>
              Penumbra is not a new power source. It is a rule for deciding which latency-tolerant
              work runs on which sunlit satellite, tick by tick.
            </p>
            <p>
              At constellation scale, the shadow is no longer an outage. It is a short, predictable
              hand-off.
            </p>
          </div>
        </div>

        <div class="rules">
          <article class="rule">
            <div class="rule-n">01</div>
            <h3>Look ahead.</h3>
            <p>
              Propagate all six shells. Every node carries a sunlit window, a next eclipse and a
              deadline horizon. No job is sent blind into a shadow.
            </p>
            <div class="rule-code">sunlit[t] → next_eclipse[t] → capacity(t)</div>
          </article>
          <article class="rule">
            <div class="rule-n">02</div>
            <h3>Pool the work.</h3>
            <p>
              Only batch and other latency-tolerant work enters the pool: inference, evals, data
              processing, training checkpoints. A job carries a deadline, not a home.
            </p>
            <div class="rule-code">deadline − now &gt; shadow_remaining ? move : hold</div>
          </article>
          <article class="rule">
            <div class="rule-n">03</div>
            <h3>Move to the light.</h3>
            <p>
              Assign the most urgent work to the sunlit fleet. Keep headroom. Checkpoint before
              the terminator. Let the far side of the constellation take the next shift.
            </p>
            <div class="rule-code">dispatch(EDF(queue), sunlit_fleet)</div>
          </article>
        </div>

        <div class="rule-quote">
          <p>
            “A battery stores yesterday’s sunlight. <em>A schedule uses today’s.</em>”
          </p>
          <span>PENUMBRA / THE ONE-LINE VERSION</span>
        </div>

        <div class="method-head">
          <div class="kicker kicker--dark"><span>05</span> METHOD &amp; SOURCES</div>
          <h2 class="display display--mid">The model, the caveats,<br /><em>the receipts.</em></h2>
        </div>

        <div class="method-grid">
          <div class="method-main">
            <p class="method-intro">
              This is a public, reproducible orbital model — not a SpaceX design review. Every fleet
              number here is <strong>SIMULATED</strong>. The inputs are the six published shells, the
              published design figures, and the Sun’s 2027 geometry.
            </p>

            <div class="method-items">
              <article class="method-item">
                <div class="method-k">01 / SOLAR GEOMETRY</div>
                <p>
                  Circular orbits at each shell midpoint. For each orbit, the Sun–plane angle is
                  <span class="formula">β = sin⁻¹(n · s)</span>. Eclipse fraction is
                  <span class="formula">acos(√(1 − (R⊕/r)²) / cos β) / π</span>.
                  We take 10-minute samples through 2027 with a Meeus Sun ephemeris: 720 uniform
                  node longitudes for each 30° shell, and 06:00/18:00 anchors with a continuous
                  uniform ±10° local-time spread for each sun-synchronous shell. R⊕ = 6,371 km;
                  small J2 drift is included for Shells 02 and 06.
                </p>
              </article>
              <article class="method-item">
                <div class="method-k">02 / FLEET ARITHMETIC</div>
                <p>
                  Full-sun compute = array kW × (175/210) × 1,000,000. The 175/210 yield is the
                  published 175 kW average compute from a 210 kW array. Firm = lowest daily fleet
                  sunlit fraction × full-sun capacity. Demand is constant by construction. The
                  400 kW case assumes compute scales with the array; with a 250 kW compute
                  ceiling, 400 kW and 300 kW have the same 199.5 GW firm capacity.
                </p>
              </article>
              <article class="method-item">
                <div class="method-k">03 / BATTERY ILLUSTRATION</div>
                <p>
                  For each shell: 175 kW × that shell’s worst 2027 eclipse duration, then scaled to
                  pack mass at 200–250 Wh/kg with 80% usable depth of discharge. That is 79.4 GWh
                  usable / 99.2 GWh nameplate across the fleet: 396.9–496.1 kt of packs at
                  250–200 Wh/kg, or 3,969–4,961 Starship payloads at 100 t. Pack only; not a
                  recommendation.
                </p>
              </article>
              <article class="method-item">
                <div class="method-k">04 / THE 97.2° QUESTION</div>
                <p>
                  FCC order DA-26-1384 lists Shell 04 at 97.2°. At 725.5 km, a sun-synchronous orbit
                  needs 98.263°; 97.2° drifts ~3.1 hours a year. Our base case corrects Shell 04 to
                  the sun-synchronous inclination the order describes. Under the literal reading —
                  starting at dawn–dusk on 1 Jan and drifting through 2027 — fleet sunlight falls to
                  <strong>80.05% mean / 75.52% worst</strong>; 300 kW still clears 175 GW with
                  <strong>188.8 GW firm</strong>, and 400 kW clears 250 GW with
                  <strong>251.7 GW firm</strong> (same compute-scaling assumption). The conclusion survives the ambiguity.
                </p>
              </article>
            </div>

            <div class="caveats">
              <div class="method-k">WHAT THIS IS NOT</div>
              <ul>
                <li>Not measured on orbit, and not a SpaceX forecast. All fleet figures are SIMULATED.</li>
                <li>No thermal transients, radiator view factors, array degradation, radiation, laser topology or latency, ground downlinks, failures, or survival loads.</li>
                <li>Mass is not in the capacity arithmetic. At 75 kW/ton, 300 kW is ~4.0 t; 400 kW needs better cells or more mass. The kW model is necessary, not sufficient.</li>
                <li>The full 1,000,000-satellite authorization is treated as present throughout 2027. This is a full-fleet design envelope, not a deployment forecast; the first FCC milestone is 2033.</li>
                <li>SpaceX has not published per-shell counts, exact local times, or how compute scales with the 300–400 kW array. Those are explicit model choices.</li>
                <li>No claim that Starmind lacks a scheduler, or that its engineers have not considered sunlight. This is an open policy testbed.</li>
              </ul>
            </div>

            <div class="prior">
              <div class="method-k">PRIOR ART / CREDIT</div>
              <p>
                Sunlight-aware scheduling is not new. <a href="https://arxiv.org/abs/2407.07337" target="_blank" rel="noreferrer">PHOENIX</a> (2024),
                <a href="https://doi.org/10.1109/ICC59461.2026.11587947" target="_blank" rel="noreferrer">Helios</a> (ICC 2026), and
                <a href="https://arxiv.org/abs/2612.13674" target="_blank" rel="noreferrer">ORBIT</a> (Dec 2026) already model sunlight,
                eclipses and battery state. Penumbra’s aim is narrower: a public, audit-friendly fleet-capacity model and
                a readable policy comparison, not the invention of the idea.
              </p>
            </div>
          </div>

          <aside class="sources">
            <div class="method-k">SOURCES / RECEIPTS</div>
            <ol class="source-list">
              <li>
                <span class="src-num">01</span>
                <div>
                  <a href="https://docs.fcc.gov/public/attachments/DA-26-1384A1.pdf" target="_blank" rel="noreferrer">FCC Space Bureau, <em>SpaceX Orbital Data Center System (Starmind) Memorandum Opinion and Order and Authorization</em>, DA-26-1384</a>
                  <span class="src-date">28 Dec 2026 · reissue of DA-26-1273 (25 Nov) · six shells, 1M authorization, milestones</span>
                </div>
              </li>
              <li>
                <span class="src-num">02</span>
                <div>
                  <a href="https://arxiv.org/abs/2612.18584" target="_blank" rel="noreferrer">P. Pallotta, <em>One million satellites in the night sky: a physical simulation of the naked-eye visibility of the Starmind constellation</em>, arXiv:2612.18584</a>
                  <span class="src-date">11 Dec 2026 · per-shell allocation and SSO plane scenarios</span>
                </div>
              </li>
              <li>
                <span class="src-num">03</span>
                <div>
                  <a href="https://rcrtech.com/semiconductor-news/nvidia-kyber-galaxy-space-qualified-ai/" target="_blank" rel="noreferrer">RCRTech, <em>Nvidia unveils Kyber Galaxy, a space-qualified AI system</em></a>
                  <span class="src-date">Dec 2026 · 210 kW array, 250 kW peak / 175 kW avg compute, 160 m² radiator, 75 m span</span>
                </div>
              </li>
              <li>
                <span class="src-num">04</span>
                <div>
                  <a href="https://x.com/elonmusk/status/2138277535976931511" target="_blank" rel="noreferrer">Elon Musk on X, <em>“~300kW of solar per satellite, maybe 400kW…”</em></a>
                  <span class="src-date">30 Dec 2026 · the hook for this brief</span>
                </div>
              </li>
              <li>
                <span class="src-num">05</span>
                <div>
                  <a href="https://doi.org/10.5281/zenodo.18521845" target="_blank" rel="noreferrer">S. Kumar, <em>Technical Feasibility of 100 kW Orbital Compute Satellites in Support of Elon Musk’s FCC Filing</em>, Zenodo</a>
                  <span class="src-date">8 Feb 2026 · duty-cycled architecture and constellation-level scheduling</span>
                </div>
              </li>
              <li>
                <span class="src-num">06</span>
                <div>
                  <a href="https://www.ainvest.com/news/spacexs-bigger-starmind-satellite-does-not-add-a-watt-per-launch-2612/" target="_blank" rel="noreferrer">AInvest / TIKR, <em>SpaceX’s Bigger Starmind Satellite Doesn’t Add a Watt per Launch</em></a>
                  <span class="src-date">31 Dec 2026 · mass, kW/ton and array-scaling analysis</span>
                </div>
              </li>
              <li>
                <span class="src-num">07</span>
                <div>
                  <a href="https://www.spacex.com/spacexsi/starmind" target="_blank" rel="noreferrer">SpaceX, <em>Starmind</em></a>
                  <span class="src-date">company overview · optical links and Gigasat production plans</span>
                </div>
              </li>
              <li>
                <span class="src-num">08</span>
                <div>
                  <a href="https://api-prod.fcc.gov/icfs-attachment/exp/api/v1/a81df57a93db4f10ac9c39bfa8373c08" target="_blank" rel="noreferrer">SpaceX letter to the FCC, <em>response to Bureau questions</em></a>
                  <span class="src-date">16 Sep 2026 · &lt;4,000 kg, &lt;1,500 m² solar, &lt;200 m² radiator envelope; dawn–dusk LTAN flexibility</span>
                </div>
              </li>
            </ol>

            <div class="data-box">
              <div class="method-k">REPRODUCE</div>
              <p>
                All 365 daily values, per-shell tables and scenario outputs are in
                <a href="/model.json">model.json</a>. Rebuild with
                <code>python3 research/orbit-audit/orbit_audit.py</code>, then
                <code>node scripts/build-model.mjs</code>; run the checks with <code>npm test</code>.
              </p>
              <p class="data-small">
                Orbit engine: <code>research/orbit-audit/orbit_audit.py</code> · build
                <code>scripts/build-model.mjs</code> · dispatch <code>src/lib/dispatch.js</code>.
                Earth imagery: Natural Earth II, rendered with CesiumJS. Source:
                <a href="https://github.com/DisruptionEngineer/penumbra" target="_blank" rel="noreferrer">github.com/DisruptionEngineer/penumbra</a>.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <footer class="footer">
      <div class="container footer-inner">
        <div>
          <div class="footer-brand">PENUMBRA</div>
          <p>An orbital power brief by Derek Mattson / BuildUseful. 31 Dec 2026.</p>
        </div>
        <p class="footer-fine">
          Not affiliated with SpaceX or X. Starmind, Starlink and NVIDIA Kyber Galaxy are marks of their owners.
          All modeled fleet figures are SIMULATED and not measurements; cited facts remain the responsibility of their sources.
        </p>
        <a class="footer-top" href="#top">Back to top ↑</a>
      </div>
    </footer>
  </div>
</template>
