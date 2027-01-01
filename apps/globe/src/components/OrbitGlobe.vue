<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { sampleFleet, sampleStateAt } from "../lib/fcc-fleet.js";
import { sunUnitAt } from "../lib/starmind-model.js";
import { gmstRad } from "../lib/geo.js";

const host = ref(null);
const timeLabel = ref("06:00 UTC · 21 JUN 2027");
let viewer = null;
let timer = null;
let observer = null;
let visible = true;
const fleet = sampleFleet({ count: 24000, date: new Date(Date.UTC(2027, 5, 21, 6, 0, 0)) });
let points = null;
let elapsed = 0;

const LIT = Cesium.Color.fromCssColorString("#ffd37a");
const DIM_LIT = Cesium.Color.fromCssColorString("#d49f4b");
const DARK = Cesium.Color.fromCssColorString("#3d4e6f");

function applyTime(tSec) {
  const date = new Date(fleet.date.getTime() + tSec * 1000);
  const sun = sunUnitAt(date);
  const gmst = gmstRad(date);
  for (let i = 0; i < fleet.count; i++) {
    const s = sampleStateAt(fleet, i, tSec, sun, gmst);
    const p = points.get(i);
    p.position = Cesium.Cartesian3.fromDegrees(s.lonDeg, s.latDeg, s.altM);
    p.color = s.lit ? (fleet.shell[i] === 0 ? DIM_LIT : LIT) : DARK;
  }
  timeLabel.value = `${String(date.getUTCHours()).padStart(2, "0")}:${String(
    date.getUTCMinutes(),
  ).padStart(2, "0")} UTC · ${date.getUTCDate()} ${date
    .toLocaleString("en-US", { month: "short", timeZone: "UTC" })
    .toUpperCase()} ${date.getUTCFullYear()}`;
}

function start() {
  if (timer) return;
  timer = setInterval(() => {
    if (!viewer || !visitedOnce) return;
    elapsed += 90;
    applyTime(elapsed);
  }, 250);
}

let visitedOnce = false;

onMounted(() => {
  if (typeof window === "undefined") return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  viewer = new Cesium.Viewer(host.value, {
    baseLayer: Cesium.ImageryLayer.fromProviderAsync(
      Cesium.TileMapServiceImageryProvider.fromUrl("/cesium/Assets/Textures/NaturalEarthII"),
    ),
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false,
    infoBox: false,
    selectionIndicator: false,
    shouldAnimate: false,
    contextOptions: { webgl: { alpha: false, antialias: true } },
  });

  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#02040a");
  viewer.scene.globe.enableLighting = true;
  viewer.scene.globe.showGroundAtmosphere = true;
  viewer.scene.globe.dynamicAtmosphereLighting = true;
  viewer.scene.globe.dynamicAtmosphereLightingFromSun = true;
  viewer.scene.skyAtmosphere.show = true;
  viewer.scene.skyAtmosphere.hueShift = -0.04;
  viewer.scene.skyAtmosphere.saturationShift = -0.18;
  viewer.scene.skyAtmosphere.brightnessShift = -0.12;
  viewer.scene.fog.enabled = false;
  viewer.scene.sun.show = false;
  viewer.scene.moon.show = false;
  viewer.scene.skyBox.show = true;

  // Deep, cold Earth: keep the terminator readable, let the fleet carry the colour.
  for (let i = 0; i < viewer.imageryLayers.length; i++) {
    const layer = viewer.imageryLayers.get(i);
    layer.brightness = 0.43;
    layer.contrast = 1.18;
    layer.saturation = 0.55;
    layer.gamma = 1.08;
  }

  viewer.scene.postProcessStages.bloom.enabled = true;
  const bloom = viewer.scene.postProcessStages.bloom;
  bloom.uniforms.glowOnly = false;
  bloom.uniforms.contrast = 128;
  bloom.uniforms.brightness = -0.28;
  bloom.uniforms.delta = 1.15;
  bloom.uniforms.sigma = 3.2;
  bloom.uniforms.stepSize = 0.7;

  viewer.clock.currentTime = Cesium.JulianDate.fromDate(fleet.date);
  viewer.clock.shouldAnimate = false;

  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(12, 15, 20800000),
  });
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = 8500000;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = 42000000;
  viewer.scene.screenSpaceCameraController.enableTilt = true;
  viewer.scene.screenSpaceCameraController.enableTranslate = false;

  points = viewer.scene.primitives.add(
    new Cesium.PointPrimitiveCollection({
      blendOption: Cesium.BlendOption.OPAQUE_AND_TRANSLUCENT,
    }),
  );
  const sun = sunUnitAt(fleet.date);
  const gmst = gmstRad(fleet.date);
  for (let i = 0; i < fleet.count; i++) {
    const s = sampleStateAt(fleet, i, 0, sun, gmst);
    points.add({
      position: Cesium.Cartesian3.fromDegrees(s.lonDeg, s.latDeg, s.altM),
      pixelSize: 2.3,
      color: s.lit ? LIT : DARK,
      scaleByDistance: new Cesium.NearFarScalar(9000000, 1.35, 42000000, 0.8),
    });
  }

  const ro = new ResizeObserver(() => {
    if (viewer) viewer.resize();
  });
  ro.observe(host.value);
  observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) visitedOnce = true;
    },
    { threshold: 0.01 },
  );
  observer.observe(host.value);

  if (!reduce) start();
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
  observer?.disconnect();
  viewer?.destroy();
  viewer = null;
  points = null;
  visitedOnce = false;
});
</script>

<template>
  <div class="orbit-host" ref="host" aria-hidden="true"></div>
  <div class="orbit-readout" aria-hidden="true">
    <span class="orbit-dot"></span>
    <span>{{ timeLabel }}</span>
    <span class="orbit-sep">/</span>
    <span>plotted sample · 1 dot ≈ 42 sats</span>
  </div>
</template>

<style scoped>
.orbit-host {
  position: absolute;
  inset: 0;
  z-index: 0;
}
.orbit-host :deep(.cesium-widget-credits),
.orbit-host :deep(.cesium-viewer-bottom) {
  display: none !important;
}
.orbit-readout {
  position: absolute;
  right: clamp(18px, 3.6vw, 56px);
  bottom: clamp(22px, 5vh, 52px);
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 10px;
  font: 500 10px/1.2 var(--mono);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(236, 230, 216, 0.6);
  white-space: nowrap;
}
.orbit-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ffd37a;
  box-shadow: 0 0 12px 2px rgba(255, 205, 105, 0.75);
}
.orbit-sep {
  opacity: 0.35;
}
@media (max-width: 760px) {
  .orbit-readout {
    left: 20px;
    right: 20px;
    bottom: 18px;
    flex-wrap: wrap;
    white-space: normal;
  }
}
</style>
