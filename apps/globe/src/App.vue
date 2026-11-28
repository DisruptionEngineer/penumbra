<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import GlobeView from "./components/GlobeView.vue";
import RailPanel from "./components/RailPanel.vue";

const tick = ref(0);
let timer = null;
onMounted(() => { timer = setInterval(() => { tick.value += 1; }, 2000); });
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <main class="shell">
    <GlobeView :tick="tick" />
    <RailPanel />
  </main>
</template>
