import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import "./styles.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";

// Cesium reads its asset root from this global at load time; the static copy
// in vite.config.js places Workers, Assets and Widgets under /cesium.
window.CESIUM_BASE_URL = "/cesium";

createApp(App).use(createPinia()).mount("#app");
