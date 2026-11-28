<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import { loadSatrecs, propagateAll } from "../lib/satellites.js";
import { terminatorRing } from "../lib/terminator.js";
import { fitShells, generateSynthetic } from "../lib/synthetic-shell.js";
import { createSyntheticPoints } from "../lib/synthetic-points.js";
import { gmstRad } from "../lib/geo.js";
import { presetById, isSynthetic, SYNTHETIC_SEED } from "../lib/scale.js";
import { sunPositionEci } from "../lib/sun.js";
import snapshot from "../data/starlink-snapshot.json";
import { useSatelliteStore } from "../stores/satellites.js";

const props = defineProps({ tick: { type: Number, default: 0 } });
const store = useSatelliteStore();
const host = ref(null);
let viewer = null;
let entities = new Map();
let terminatorEntity = null;
let handler = null;
let synth = null;
let synthSet = null;
let synthKey = null;
const records = loadSatrecs(snapshot);
const shells = fitShells(snapshot.satellites);
const WINDOW_START_MS = Date.parse("2026-11-28T00:00:00Z");

function colorFor(sunlit) {
  return sunlit ? Cesium.Color.fromCssColorString("#ffd166") : Cesium.Color.fromCssColorString("#4a5a78");
}

function renderSatellites(date) {
  const show = store.layers.real;
  const states = propagateAll(records, date);
  for (const s of states) {
    const pos = Cesium.Cartesian3.fromDegrees(s.lon, s.lat, s.altKm * 1000);
    let entity = entities.get(s.name);
    if (!entity) {
      entity = viewer.entities.add({
        name: s.name,
        position: pos,
        point: { pixelSize: 6, color: colorFor(s.sunlit), outlineColor: Cesium.Color.BLACK, outlineWidth: 1 },
      });
      entities.set(s.name, entity);
    }
    entity.position = pos;
    entity.show = show;
    entity.point.color = colorFor(s.sunlit);
    entity.point.pixelSize = store.selectedName === s.name ? 12 : 6;
  }
  return states;
}

function renderTerminator(date) {
  const ring = terminatorRing(date, 180);
  const positions = ring.map(([lon, lat]) => Cesium.Cartesian3.fromDegrees(lon, lat, 0));
  if (!terminatorEntity) {
    terminatorEntity = viewer.entities.add({
      name: "Terminator",
      polyline: { positions, width: 2, material: Cesium.Color.fromCssColorString("#6ea8ff").withAlpha(0.8) },
    });
  } else {
    terminatorEntity.polyline.positions = positions;
  }
  terminatorEntity.show = store.layers.terminator;
}

/** Rebuild the PROJECTED synthetic layer for the chosen scale. Real satellites stay on their own layer. */
function renderSynthetic(date) {
  if (!synth) return;
  const preset = presetById(store.scaleId);
  if (!isSynthetic(preset) || !store.layers.synthetic) {
    synth.points.show = false;
    return;
  }
  const key = preset.id;
  if (synthKey !== key) {
    synthSet = generateSynthetic(shells, preset.count, SYNTHETIC_SEED);
    synthKey = key;
  }
  synth.points.show = true;
  const sun = sunPositionEci(date);
  const len = Math.hypot(sun.x, sun.y, sun.z);
  const tS = (date.getTime() - WINDOW_START_MS) / 1000;
  const stats = synth.update(synthSet, tS, gmstRad(date), [sun.x / len, sun.y / len, sun.z / len]);
  store.synthUpdateMs = stats.updateMs;
  store.synthCount = stats.count;
  store.synthLit = stats.litCount;
}

function tick(date) {
  renderSatellites(date);
  renderTerminator(date);
  renderSynthetic(date);
  if (store.tracking && store.selectedName) {
    const e = entities.get(store.selectedName);
    if (e) viewer.trackedEntity = e;
  }
}

onMounted(() => {
  viewer = new Cesium.Viewer(host.value, {
    baseLayer: Cesium.ImageryLayer.fromProviderAsync(Cesium.TileMapServiceImageryProvider.fromUrl(
      "/cesium/Assets/Textures/NaturalEarthII",
    )),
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
    creditContainer: undefined,
  });
  viewer.scene.globe.enableLighting = true;
  viewer.scene.skyAtmosphere.show = true;
  viewer.scene.globe.showGroundAtmosphere = true;
  viewer.scene.postProcessStages.bloom.enabled = true;
  viewer.scene.postProcessStages.bloom.uniforms.glowOnly = false;
  viewer.scene.postProcessStages.bloom.uniforms.contrast = 128;
  viewer.scene.postProcessStages.bloom.uniforms.brightness = -0.3;
  viewer.scene.camera.flyTo({ destination: Cesium.Cartesian3.fromDegrees(0, 20, 22000000) });

  synth = createSyntheticPoints(viewer.scene);

  handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  handler.setInputAction((click) => {
    const picked = viewer.scene.pick(click.position);
    if (picked?.id?.name && entities.has(picked.id.name)) {
      store.select(picked.id.name);
    } else {
      store.clear();
      viewer.trackedEntity = undefined;
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);


  tick(new Date());
});

watch(() => props.tick, () => tick(new Date()));
watch(() => [store.scaleId, store.layers.synthetic, store.layers.real, store.layers.terminator], () => tick(new Date()));
watch(() => store.tracking, (on) => {
  if (!on && viewer) viewer.trackedEntity = undefined;
});

onBeforeUnmount(() => {
  handler?.destroy();
  synth?.destroy();
  viewer?.destroy();
  entities = new Map();
});
</script>

<template>
  <div ref="host" class="globe" data-testid="globe"></div>
</template>

<style scoped>
.globe { position: absolute; inset: 0; }
</style>
